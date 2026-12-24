/**
 * Gemini TTS Studio — AI Features & Multi-Speaker Dialogue Engine
 * Exposes window.AIFeatures (zero global namespace pollution).
 */
(function (global) {
  'use strict';

  const INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
  const DEFAULT_TTS_MODEL = 'gemini-3.8-flash-tts';
  const DEFAULT_VOICE = 'Puck';
  const DEFAULT_STYLE =
    'Speak naturally, clearly, and expressively at a comfortable conversational pace.';
  const TRANSIENT_STATUSES = new Set([429, 500, 503, 504]);
  const MAX_RETRY_ATTEMPTS = 4;
  const MAX_SPEAKERS_PER_BATCH = 4;

  const TRANSFORM_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

  // ===== Internal Helpers =====

  function sleep(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal && signal.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
      }
      const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      };
      const timer = setTimeout(() => {
        if (signal) signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      if (signal) {
        signal.addEventListener('abort', onAbort, { once: true });
      }
    });
  }

  function base64ToUint8Array(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    if (typeof atob === 'function') {
      const binStr = atob(clean);
      const len = binStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binStr.charCodeAt(i);
      }
      return bytes;
    }
    if (typeof Buffer !== 'undefined') {
      const buf = Buffer.from(clean, 'base64');
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    }
    throw new Error('Base64 decoding is not supported in this environment.');
  }

  function parseApiErrorMessage(errText) {
    if (!errText) return '';
    try {
      const parsed = JSON.parse(errText);
      return (parsed && parsed.error && parsed.error.message) || errText;
    } catch (_) {
      return errText;
    }
  }

  function isModelNotFoundError(status, message) {
    if (status === 404) return true;
    if (status === 400) {
      const lower = String(message || '').toLowerCase();
      return (
        lower.includes('model') &&
        (lower.includes('not found') ||
          lower.includes('does not exist') ||
          lower.includes('not supported') ||
          lower.includes('unknown') ||
          lower.includes('invalid'))
      );
    }
    return false;
  }

  function resolveSpeakerVoice(voiceMap, speaker, defaultVoice) {
    const entry = voiceMap && Object.prototype.hasOwnProperty.call(voiceMap, speaker)
      ? voiceMap[speaker]
      : null;
    if (typeof entry === 'string' && entry.trim()) {
      return entry.trim();
    }
    if (entry && typeof entry === 'object' && typeof entry.voice === 'string' && entry.voice.trim()) {
      return entry.voice.trim();
    }
    return (defaultVoice && String(defaultVoice).trim()) || DEFAULT_VOICE;
  }

  function resolveSpeakerStyle(voiceMap, speaker, turnStyle, defaultStyle) {
    if (typeof turnStyle === 'string' && turnStyle.trim()) {
      return turnStyle.trim();
    }
    const entry = voiceMap && Object.prototype.hasOwnProperty.call(voiceMap, speaker)
      ? voiceMap[speaker]
      : null;
    if (entry && typeof entry === 'object' && typeof entry.style === 'string' && entry.style.trim()) {
      return entry.style.trim();
    }
    return (defaultStyle && String(defaultStyle).trim()) || DEFAULT_STYLE;
  }

  // ===== 1. Smart Unlimited Text Chunker =====

  /**
   * Splits arbitrarily long text into clean chunks under maxChars,
   * respecting paragraphs, Burmese (။, ၊), English (.!?), CJK (。！？), and newlines.
   *
   * @param {string} rawText
   * @param {number} [maxChars=1400]
   * @returns {string[]}
   */
  function splitTextIntoChunks(rawText, maxChars = 1400) {
    const limit = Math.max(1, Math.floor(Number(maxChars) || 1400));
    const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!text) return [];
    if (text.length <= limit) return [text];

    const paragraphs = text
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const chunks = [];
    let current = '';

    const flush = () => {
      if (current.trim()) {
        chunks.push(current.trim());
        current = '';
      }
    };

    for (const para of paragraphs) {
      if (para.length <= limit) {
        if (current && current.length + 2 + para.length > limit) {
          flush();
        }
        current = current ? `${current}\n\n${para}` : para;
        continue;
      }

      // Paragraph exceeds limit -> split into sentences (Burmese ။, Latin .!?, CJK 。！？, or single newlines)
      flush();
      const sentences = para.match(/[^။.!?。！？\n]+[။.!?。！？\n]*/g) || [para];

      for (const sent of sentences) {
        const s = sent.trim();
        if (!s) continue;

        if (s.length <= limit) {
          if (current && current.length + 1 + s.length > limit) {
            flush();
          }
          current = current ? `${current} ${s}` : s;
        } else {
          // Oversized single sentence -> split on Burmese ၊, commas, spaces, or hard limit
          flush();
          let remaining = s;
          while (remaining.length > limit) {
            let cut = -1;
            const slice = remaining.slice(0, limit);
            for (const delim of ['၊', '，', '、', ', ', '; ', ' ', '\u200c']) {
              const idx = slice.lastIndexOf(delim);
              if (idx > limit * 0.45) {
                cut = idx + delim.length;
                break;
              }
            }
            if (cut === -1) cut = limit;
            const piece = remaining.slice(0, cut).trim();
            if (piece) chunks.push(piece);
            remaining = remaining.slice(cut).trim();
          }
          if (remaining) current = remaining;
        }
      }
      flush();
    }

    flush();
    return chunks;
  }

  // ===== 2. Dialogue Turn Parser =====

  /**
   * Parses dialogue lines like `Host: Hello` or `မောင်မောင်: မင်္ဂလာပါ` (supports `:` and `：`).
   * Continuation lines without a speaker label append to the previous turn.
   * If no speaker label appears anywhere, defaults to `Speaker 1`.
   *
   * @param {string} rawText
   * @returns {{ speakers: string[], turns: Array<{ speaker: string, text: string }> }}
   */
  function parseDialogueTurns(rawText) {
    const normalized = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!normalized) {
      return { speakers: [], turns: [] };
    }

    const lines = normalized.split('\n');
    const rawTurns = [];
    let currentTurn = null;

    // Matches `<Speaker>: <text>` or `<Speaker>：<text>`
    const speakerLineRe = /^([^:：\n]{1,40}?)\s*[:：]\s*(.*)$/;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      const match = line.match(speakerLineRe);
      let isSpeakerLine = false;
      let candidateSpeaker = '';
      let restText = '';

      if (match) {
        candidateSpeaker = match[1].replace(/\s+/g, ' ').trim();
        restText = match[2].trim();

        const isUrl = /^https?$/i.test(candidateSpeaker) && restText.startsWith('//');
        const isTimestamp = /^\d+$/.test(candidateSpeaker) && /^\d/.test(restText);
        const hasSentencePunct = /[။!?。！？]/.test(candidateSpeaker);
        const wordCount = candidateSpeaker.split(/\s+/).length;

        if (candidateSpeaker && !isUrl && !isTimestamp && !hasSentencePunct && wordCount <= 5) {
          isSpeakerLine = true;
        }
      }

      if (isSpeakerLine) {
        currentTurn = { speaker: candidateSpeaker, text: restText };
        rawTurns.push(currentTurn);
      } else if (currentTurn) {
        currentTurn.text = currentTurn.text ? `${currentTurn.text}\n${line}` : line;
      } else {
        currentTurn = { speaker: 'Speaker 1', text: line };
        rawTurns.push(currentTurn);
      }
    }

    // Keep only turns with actual spoken text
    const turns = rawTurns
      .map((t) => ({ speaker: t.speaker, text: t.text.trim() }))
      .filter((t) => t.text.length > 0);

    const speakers = [];
    const seen = new Set();
    for (const turn of turns) {
      if (!seen.has(turn.speaker)) {
        seen.add(turn.speaker);
        speakers.push(turn.speaker);
      }
    }

    return { speakers, turns };
  }

  // ===== 3. Dialogue Batch Grouper =====

  /**
   * Splits dialogue turns into batches where each batch has <= 4 unique speakers
   * AND total character count <= maxChars, with `text` formatted as `Speaker: line\n...`.
   *
   * @param {Array<{ speaker: string, text: string, style?: string }>} turns
   * @param {number} [maxChars=1400]
   * @returns {Array<{ speakers: string[], turns: Array<{ speaker: string, text: string }>, text: string }>}
   */
  function groupDialogueIntoBatches(turns, maxChars = 1400) {
    if (!Array.isArray(turns) || turns.length === 0) return [];
    const limit = Math.max(1, Math.floor(Number(maxChars) || 1400));

    // Pre-expand any single turn whose formatted line exceeds maxChars
    const expandedTurns = [];
    for (const turn of turns) {
      if (!turn || typeof turn.text !== 'string') continue;
      const text = turn.text.trim();
      if (!text) continue;
      const speaker = (turn.speaker && String(turn.speaker).trim()) || 'Speaker 1';
      const prefixLen = speaker.length + 2; // `${speaker}: `
      const singleLineLen = prefixLen + text.length;

      if (singleLineLen <= limit) {
        expandedTurns.push(
          turn.style ? { speaker, text, style: turn.style } : { speaker, text }
        );
      } else {
        const textBudget = Math.max(1, limit - prefixLen);
        const parts = splitTextIntoChunks(text, textBudget);
        for (const part of parts) {
          expandedTurns.push(
            turn.style ? { speaker, text: part, style: turn.style } : { speaker, text: part }
          );
        }
      }
    }

    if (expandedTurns.length === 0) return [];

    const batches = [];
    let batchTurns = [];
    let batchSpeakers = [];
    let batchSpeakerSet = new Set();
    let batchChars = 0;

    const flushBatch = () => {
      if (batchTurns.length === 0) return;
      batches.push({
        speakers: batchSpeakers.slice(),
        turns: batchTurns.slice(),
        text: batchTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      });
      batchTurns = [];
      batchSpeakers = [];
      batchSpeakerSet = new Set();
      batchChars = 0;
    };

    for (const turn of expandedTurns) {
      const formattedLen = turn.speaker.length + 2 + turn.text.length;
      const separatorLen = batchTurns.length > 0 ? 1 : 0; // '\n'
      const wouldExceedChars = batchTurns.length > 0 && batchChars + separatorLen + formattedLen > limit;
      const wouldExceedSpeakers =
        !batchSpeakerSet.has(turn.speaker) && batchSpeakerSet.size >= MAX_SPEAKERS_PER_BATCH;

      if (wouldExceedChars || wouldExceedSpeakers) {
        flushBatch();
      }

      if (!batchSpeakerSet.has(turn.speaker)) {
        batchSpeakerSet.add(turn.speaker);
        batchSpeakers.push(turn.speaker);
      }
      batchChars += (batchTurns.length > 0 ? 1 : 0) + formattedLen;
      batchTurns.push(turn);
    }

    flushBatch();
    return batches;
  }

  // ===== 4. Gemini 3.8 TTS Multi-Speaker / Single-Speaker Batch Call =====

  /**
   * Calls Gemini 3.8 TTS (v1beta/interactions) for a batch of 1–4 unique speakers.
   *
   * @param {object} opts
   * @param {string} opts.apiKey
   * @param {Array<{ speaker?: string, text: string, style?: string }>} opts.turns
   * @param {Record<string, string | { voice: string, style?: string }>} [opts.voiceMap]
   * @param {string} [opts.defaultVoice='Puck']
   * @param {string} [opts.defaultStyle]
   * @param {string} [opts.model='gemini-3.8-flash-tts']
   * @param {AbortSignal} [opts.signal]
   * @param {string} [opts.lang='en']
   * @returns {Promise<{ bytes: Uint8Array, mimeType: string }>}
   */
  async function callGeminiTtsBatch({
    apiKey,
    turns,
    voiceMap = {},
    defaultVoice = DEFAULT_VOICE,
    defaultStyle = DEFAULT_STYLE,
    model = DEFAULT_TTS_MODEL,
    signal,
    lang = 'en',
  }) {
    if (!apiKey || !String(apiKey).trim()) {
      throw new Error(
        lang === 'my'
          ? 'Google AI Studio API Key မထည့်ရသေးပါ။'
          : 'Google AI Studio API Key is required.'
      );
    }

    const cleanTurns = (Array.isArray(turns) ? turns : [])
      .map((t) => ({
        speaker: (t && t.speaker && String(t.speaker).trim()) || 'Speaker 1',
        text: (t && typeof t.text === 'string' ? t.text.trim() : ''),
        style: t && t.style ? String(t.style).trim() : undefined,
      }))
      .filter((t) => t.text.length > 0);

    if (cleanTurns.length === 0) {
      throw new Error('No non-empty dialogue turns provided for TTS batch.');
    }

    const uniqueSpeakers = [];
    const seenSpeakers = new Set();
    for (const turn of cleanTurns) {
      if (!seenSpeakers.has(turn.speaker)) {
        seenSpeakers.add(turn.speaker);
        uniqueSpeakers.push(turn.speaker);
      }
    }

    if (uniqueSpeakers.length > MAX_SPEAKERS_PER_BATCH) {
      throw new Error(
        `TTS batch has ${uniqueSpeakers.length} unique speakers; maximum is ${MAX_SPEAKERS_PER_BATCH}.`
      );
    }

    const isMultiSpeaker = uniqueSpeakers.length > 1;

    const content = cleanTurns.map((turn) => {
      const style = resolveSpeakerStyle(voiceMap, turn.speaker, turn.style, defaultStyle);
      const speechMetadata = isMultiSpeaker
        ? { type: 'speech_metadata', speaker: turn.speaker, style }
        : { type: 'speech_metadata', style };

      return {
        type: 'text',
        text: turn.text,
        annotations: [speechMetadata],
      };
    });

    const speechConfig = isMultiSpeaker
      ? uniqueSpeakers.map((speaker) => ({
          speaker,
          voice: resolveSpeakerVoice(voiceMap, speaker, defaultVoice),
        }))
      : [
          {
            voice: resolveSpeakerVoice(voiceMap, uniqueSpeakers[0], defaultVoice),
          },
        ];

    const payload = {
      model: model || DEFAULT_TTS_MODEL,
      input: [
        {
          type: 'user_input',
          content,
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: speechConfig,
      },
    };

    let lastErr = null;
    for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
      const resp = await fetch(INTERACTIONS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey.trim(),
        },
        body: JSON.stringify(payload),
        signal,
      });

      if (resp.ok) {
        // Never retry HTTP 200 parse errors
        const body = await resp.json();

        for (const st of body.steps || []) {
          for (const c of st.content || []) {
            if (c && c.type === 'audio' && c.data) {
              return {
                bytes: base64ToUint8Array(c.data),
                mimeType: c.mime_type || 'audio/wav',
              };
            }
          }
        }

        for (const out of body.outputs || []) {
          if (out && out.type === 'audio' && out.data) {
            return {
              bytes: base64ToUint8Array(out.data),
              mimeType: out.mime_type || 'audio/wav',
            };
          }
        }

        throw new Error('API returned HTTP 200 but no audio data was found.');
      }

      const errText = await resp.text().catch(() => '');
      const parsedMsg = parseApiErrorMessage(errText);

      if (TRANSIENT_STATUSES.has(resp.status) && attempt < MAX_RETRY_ATTEMPTS) {
        lastErr = new Error(`HTTP ${resp.status}: ${parsedMsg}`);
        const baseMs = resp.status === 429 ? 2500 : 1500;
        const backoffMs = baseMs * Math.pow(2, attempt - 1);
        await sleep(backoffMs, signal);
        continue;
      }

      if (resp.status === 400 || resp.status === 401 || resp.status === 403) {
        throw new Error(
          lang === 'my'
            ? `API Key မမှန်ကန်ပါ သို့မဟုတ် ခွင့်ပြုချက်မရှိပါ (HTTP ${resp.status}): ${parsedMsg}`
            : `Invalid or unauthorized API Key (HTTP ${resp.status}): ${parsedMsg}`
        );
      }

      throw new Error(`HTTP ${resp.status}: ${parsedMsg}`);
    }

    throw lastErr || new Error('TTS request failed after retries.');
  }

  // ===== 5. AI Script Transformer =====

  function buildTransformPrompt(mode, text) {
    switch (mode) {
      case 'clean':
        return (
          'Clean the following text so it reads smoothly and naturally as spoken voiceover narration.\n' +
          'Rules:\n' +
          '- Remove markdown symbols (#, *, _, `, >), bullet symbols, URLs, hashtags, emojis, and messy formatting.\n' +
          '- Expand or smooth awkward abbreviations/symbols so a narrator can read them aloud naturally.\n' +
          '- Preserve the exact original language (Burmese, English, etc.) and meaning.\n' +
          '- Output ONLY the cleaned spoken text with no introduction, explanation, or markdown code fences.\n\n' +
          'TEXT:\n' +
          text
        );

      case 'translate-my':
        return (
          'Translate the following text into natural, lively spoken Burmese (Myanmar) suitable for voiceover narration.\n' +
          'Rules:\n' +
          '- Use smooth, idiomatic spoken Burmese phrasing (avoid stiff or robotic literal translation).\n' +
          '- Keep punctuation clean for natural pacing (use ။ and ၊ appropriately).\n' +
          '- Output ONLY the Burmese narration text with no introduction, notes, or markdown formatting.\n\n' +
          'TEXT:\n' +
          text
        );

      case 'translate-en':
        return (
          'Translate the following text into natural, clear spoken English suitable for voiceover narration.\n' +
          'Rules:\n' +
          '- Use smooth, conversational, easy-to-read English phrasing.\n' +
          '- Preserve the original meaning and tone.\n' +
          '- Output ONLY the English narration text with no introduction, notes, or markdown formatting.\n\n' +
          'TEXT:\n' +
          text
        );

      case 'dialogue':
        return (
          'Convert the following text into an engaging 2-speaker podcast dialogue between Host and Guest.\n' +
          'Rules:\n' +
          '- Format EVERY line strictly as "Host: ..." or "Guest: ..." (one turn per line).\n' +
          '- Preserve the original language of the input text (e.g., if Burmese, write the dialogue in natural spoken Burmese; if English, write in English).\n' +
          '- Keep turns punchy and conversational (1-3 sentences per turn) while covering all key ideas.\n' +
          '- Do NOT use markdown bolding, bullet points, or bracketed stage directions like [laughs] or [pause].\n' +
          '- Output ONLY the dialogue lines with no introduction or commentary.\n\n' +
          'TEXT:\n' +
          text
        );

      default:
        throw new Error(`Unsupported transform mode: "${mode}". Expected one of: clean, translate-my, translate-en, dialogue.`);
    }
  }

  function extractTextFromInteractionBody(body) {
    const stepTexts = [];
    for (const st of body.steps || []) {
      for (const c of st.content || []) {
        if (c && c.type === 'text' && typeof c.text === 'string' && c.text.trim()) {
          stepTexts.push(c.text);
        }
      }
    }
    if (stepTexts.length > 0) {
      return stepTexts.join('\n').trim();
    }

    const outputTexts = [];
    for (const out of body.outputs || []) {
      if (out && out.type === 'text' && typeof out.text === 'string' && out.text.trim()) {
        outputTexts.push(out.text);
      }
    }
    if (outputTexts.length > 0) {
      return outputTexts.join('\n').trim();
    }

    return '';
  }

  /**
   * Transforms a script using Gemini Interactions API (gemini-3.5-flash-lite with fallback to gemini-4-hydrogen).
   *
   * @param {object} opts
   * @param {string} opts.apiKey
   * @param {string} opts.text
   * @param {'clean'|'translate-my'|'translate-en'|'dialogue'} opts.mode
   * @param {AbortSignal} [opts.signal]
   * @returns {Promise<string>}
   */
  async function transformScript({ apiKey, text, mode, signal }) {
    if (!apiKey || !String(apiKey).trim()) {
      throw new Error('Google AI Studio API Key is required.');
    }
    const cleanInput = String(text || '').trim();
    if (!cleanInput) {
      throw new Error('Input text is empty.');
    }

    const prompt = buildTransformPrompt(mode, cleanInput);
    let lastErr = null;

    for (let mIdx = 0; mIdx < TRANSFORM_MODELS.length; mIdx++) {
      const model = TRANSFORM_MODELS[mIdx];
      const hasFallback = mIdx < TRANSFORM_MODELS.length - 1;
      let shouldFallbackModel = false;

      const payload = {
        model,
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text: prompt,
              },
            ],
          },
        ],
      };

      for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
        const resp = await fetch(INTERACTIONS_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey.trim(),
          },
          body: JSON.stringify(payload),
          signal,
        });

        if (resp.ok) {
          // Never retry HTTP 200 parse errors
          const body = await resp.json();
          const extracted = extractTextFromInteractionBody(body);
          if (!extracted) {
            throw new Error('API returned HTTP 200 but no text output was found.');
          }
          // Strip accidental outer markdown fences if present
          return extracted.replace(/^```(?:\w+)?\n([\s\S]*?)\n```$/m, '$1').trim();
        }

        const errText = await resp.text().catch(() => '');
        const parsedMsg = parseApiErrorMessage(errText);

        if (hasFallback && isModelNotFoundError(resp.status, parsedMsg)) {
          shouldFallbackModel = true;
          lastErr = new Error(`Model ${model} unavailable (HTTP ${resp.status}): ${parsedMsg}`);
          break;
        }

        if (TRANSIENT_STATUSES.has(resp.status) && attempt < MAX_RETRY_ATTEMPTS) {
          lastErr = new Error(`HTTP ${resp.status}: ${parsedMsg}`);
          const baseMs = resp.status === 429 ? 2500 : 1500;
          const backoffMs = baseMs * Math.pow(2, attempt - 1);
          await sleep(backoffMs, signal);
          continue;
        }

        throw new Error(`HTTP ${resp.status}: ${parsedMsg}`);
      }

      if (shouldFallbackModel) {
        continue;
      }
    }

    throw lastErr || new Error('Script transform request failed.');
  }

  // ===== Public API =====
  global.AIFeatures = {
    splitTextIntoChunks,
    parseDialogueTurns,
    groupDialogueIntoBatches,
    callGeminiTtsBatch,
    transformScript,
  };
})(typeof window !== 'undefined' ? window : globalThis);
