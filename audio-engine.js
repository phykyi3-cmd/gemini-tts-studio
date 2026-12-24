/**
 * Gemini TTS Studio — Audio Engine
 * Pure browser audio utilities: PCM extraction, Web Audio studio mastering,
 * lossless WAV stitching, client-side MP3 encoding (via lamejs), and SRT generation.
 * Exposes window.AudioEngine.
 */
(function (global) {
  'use strict';

  /**
   * Decodes a Base64 string into a Uint8Array.
   * @param {string} b64
   * @returns {Uint8Array}
   */
  function base64ToUint8Array(b64) {
    const binStr = atob(b64);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Extracts raw 16-bit PCM Int16Array + sampleRate + numChannels from
   * WAV (RIFF/WAVE), raw L16 PCM, or compressed audio via decodeAudioData fallback.
   * @param {Uint8Array} bytes
   * @param {string} [mimeType='']
   * @returns {Promise<{ pcm: Int16Array, sampleRate: number, numChannels: number }>}
   */
  async function extractPcmFromBytes(bytes, mimeType = '') {
    // 1. Check RIFF/WAVE header
    if (
      bytes.length > 44 &&
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45
    ) {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      let offset = 12;
      let sampleRate = 24000;
      let numChannels = 1;
      let bitsPerSample = 16;

      while (offset + 8 <= bytes.length) {
        const chunkId = String.fromCharCode(
          bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]
        );
        const chunkSize = view.getUint32(offset + 4, true);

        if (chunkId === 'fmt ') {
          numChannels = view.getUint16(offset + 10, true);
          sampleRate = view.getUint32(offset + 12, true);
          bitsPerSample = view.getUint16(offset + 22, true);
        } else if (chunkId === 'data') {
          const dataStart = offset + 8;
          const dataEnd = Math.min(dataStart + chunkSize, bytes.length);
          const pcmBytes = bytes.slice(dataStart, dataEnd);
          if (bitsPerSample === 16) {
            return {
              pcm: new Int16Array(
                pcmBytes.buffer,
                pcmBytes.byteOffset,
                Math.floor(pcmBytes.byteLength / 2)
              ),
              sampleRate,
              numChannels,
            };
          }
        }
        offset += 8 + chunkSize + (chunkSize % 2);
      }
    }

    // 2. Raw PCM (e.g., audio/L16;codec=pcm;rate=24000 or audio/pcm)
    const lowerMime = (mimeType || '').toLowerCase();
    if (lowerMime.includes('pcm') || lowerMime.includes('l16') || !lowerMime) {
      const rateMatch = lowerMime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
      const evenLen = bytes.byteLength - (bytes.byteLength % 2);
      const copy = bytes.slice(0, evenLen);
      return {
        pcm: new Int16Array(copy.buffer, copy.byteOffset, evenLen / 2),
        sampleRate,
        numChannels: 1,
      };
    }

    // 3. Fallback for compressed audio (MP3/OGG/AAC/etc.) via Web Audio API
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      throw new Error('Web Audio API is not supported in this browser.');
    }
    const audioCtx = new AudioCtx();
    try {
      const copyBuf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      const decoded = await audioCtx.decodeAudioData(copyBuf);
      const channelData = decoded.getChannelData(0);
      const pcm = new Int16Array(channelData.length);
      for (let i = 0; i < channelData.length; i++) {
        const s = Math.max(-1, Math.min(1, channelData[i]));
        pcm[i] = s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
      }
      return { pcm, sampleRate: decoded.sampleRate, numChannels: 1 };
    } finally {
      await audioCtx.close();
    }
  }

  /**
   * Applies broadcast-style voice mastering to a mono 16-bit PCM Int16Array using OfflineAudioContext:
   * - Highpass filter @ 78Hz
   * - Warmth peaking EQ +2.2dB @ 150Hz
   * - Clarity peaking EQ +2.0dB @ 3200Hz
   * - DynamicsCompressor (threshold -18dB, ratio 2.5, attack 0.008s, release 0.12s)
   * - Peak normalization to 0.94 (-0.5 dBFS)
   * Gracefully returns original pcmInt16 if OfflineAudioContext is unavailable or fails.
   *
   * @param {Int16Array} pcmInt16
   * @param {number} [sampleRate=24000]
   * @returns {Promise<Int16Array>}
   */
  async function polishPcm(pcmInt16, sampleRate = 24000) {
    if (!pcmInt16 || pcmInt16.length === 0) {
      return pcmInt16;
    }

    const OfflineCtx = global.OfflineAudioContext || global.webkitOfflineAudioContext;
    if (!OfflineCtx) {
      return pcmInt16;
    }

    try {
      const length = pcmInt16.length;
      const offlineCtx = new OfflineCtx(1, length, sampleRate);
      const inputBuffer = offlineCtx.createBuffer(1, length, sampleRate);
      const channelData = inputBuffer.getChannelData(0);

      for (let i = 0; i < length; i++) {
        channelData[i] = pcmInt16[i] / 32768;
      }

      const source = offlineCtx.createBufferSource();
      source.buffer = inputBuffer;

      // 1. Highpass 78Hz (removes sub-bass rumble)
      const highpass = offlineCtx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 78;
      highpass.Q.value = 0.707;

      // 2. Warmth peaking +2.2dB @ 150Hz
      const warmth = offlineCtx.createBiquadFilter();
      warmth.type = 'peaking';
      warmth.frequency.value = 150;
      warmth.Q.value = 1.0;
      warmth.gain.value = 2.2;

      // 3. Clarity peaking +2.0dB @ 3200Hz
      const clarity = offlineCtx.createBiquadFilter();
      clarity.type = 'peaking';
      clarity.frequency.value = 3200;
      clarity.Q.value = 1.0;
      clarity.gain.value = 2.0;

      // 4. DynamicsCompressor
      const compressor = offlineCtx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.ratio.value = 2.5;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.12;
      compressor.knee.value = 12;

      source.connect(highpass);
      highpass.connect(warmth);
      warmth.connect(clarity);
      clarity.connect(compressor);
      compressor.connect(offlineCtx.destination);

      source.start(0);
      const renderedBuffer = await offlineCtx.startRendering();
      const rendered = renderedBuffer.getChannelData(0);

      // 5. Peak normalize to 0.94 (-0.5 dBFS)
      let peak = 0;
      for (let i = 0; i < rendered.length; i++) {
        const abs = Math.abs(rendered[i]);
        if (abs > peak) peak = abs;
      }

      const targetPeak = 0.94;
      const gain = peak > 1e-4 ? targetPeak / peak : 1.0;

      const outPcm = new Int16Array(rendered.length);
      for (let i = 0; i < rendered.length; i++) {
        const sample = Math.max(-1, Math.min(1, rendered[i] * gain));
        outPcm[i] = sample < 0
          ? Math.max(-32768, Math.round(sample * 0x8000))
          : Math.min(32767, Math.round(sample * 0x7fff));
      }

      return outPcm;
    } catch (err) {
      console.warn('[AudioEngine] polishPcm failed, returning original PCM:', err);
      return pcmInt16;
    }
  }

  /**
   * Encodes an array of Int16Array PCM chunks into a single valid WAV Blob
   * with optional silence gaps and 140-bar waveform peaks.
   *
   * @param {Int16Array[]} pcmChunks
   * @param {number} [sampleRate=24000]
   * @param {number} [numChannels=1]
   * @param {number} [pauseMs=180]
   * @returns {{ blob: Blob, durationSec: number, sampleRate: number, numChannels: number, peaks: number[] }}
   */
  function buildWavBlobFromPcmChunks(pcmChunks, sampleRate = 24000, numChannels = 1, pauseMs = 180) {
    const chunks = Array.isArray(pcmChunks) ? pcmChunks.filter((c) => c && c.length > 0) : [];
    const pauseSamples = Math.max(0, Math.floor((sampleRate * pauseMs) / 1000)) * numChannels;

    let totalSamples = 0;
    for (let i = 0; i < chunks.length; i++) {
      totalSamples += chunks[i].length;
      if (i < chunks.length - 1 && pauseSamples > 0) {
        totalSamples += pauseSamples;
      }
    }

    const dataByteLength = totalSamples * 2;
    const buffer = new ArrayBuffer(44 + dataByteLength);
    const view = new DataView(buffer);

    const writeStr = (off, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(off + i, str.charCodeAt(i));
      }
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataByteLength, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM fmt chunk size
    view.setUint16(20, 1, true);  // AudioFormat = 1 (PCM)
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true); // ByteRate
    view.setUint16(32, numChannels * 2, true);              // BlockAlign
    view.setUint16(34, 16, true);                           // BitsPerSample
    writeStr(36, 'data');
    view.setUint32(40, dataByteLength, true);

    const outPcm = new Int16Array(buffer, 44, totalSamples);
    let cursor = 0;
    for (let i = 0; i < chunks.length; i++) {
      outPcm.set(chunks[i], cursor);
      cursor += chunks[i].length;
      if (i < chunks.length - 1 && pauseSamples > 0) {
        cursor += pauseSamples; // Already zero-filled silence
      }
    }

    // Compute 140 waveform peak bars
    const barCount = 140;
    const peaks = [];
    if (totalSamples === 0) {
      for (let b = 0; b < barCount; b++) peaks.push(0.06);
    } else {
      const step = Math.max(1, Math.floor(totalSamples / barCount));
      for (let b = 0; b < barCount; b++) {
        const start = b * step;
        const end = Math.min(start + step, totalSamples);
        let maxVal = 0;
        const innerStep = Math.max(1, Math.floor((end - start) / 64));
        for (let i = start; i < end; i += innerStep) {
          const v = Math.abs(outPcm[i]) / 32768;
          if (v > maxVal) maxVal = v;
        }
        peaks.push(Math.max(0.06, Math.min(1, maxVal)));
      }
    }

    const durationSec = totalSamples / (sampleRate * numChannels);
    return {
      blob: new Blob([buffer], { type: 'audio/wav' }),
      durationSec,
      sampleRate,
      numChannels,
      peaks,
    };
  }

  /**
   * Encodes an array of mono Int16Array PCM chunks into a 128 kbps MP3 Blob
   * using global window.lamejs.
   *
   * @param {Int16Array[]} pcmChunks
   * @param {number} [sampleRate=24000]
   * @param {number} [pauseMs=180]
   * @returns {{ blob: Blob, durationSec: number, sizeMB: number }}
   */
  function encodeMp3FromPcmChunks(pcmChunks, sampleRate = 24000, pauseMs = 180) {
    const lame = global.lamejs;
    if (!lame || typeof lame.Mp3Encoder !== 'function') {
      throw new Error('MP3 encoder (window.lamejs) is not loaded. Ensure lamejs is included before exporting MP3.');
    }

    const chunks = Array.isArray(pcmChunks) ? pcmChunks.filter((c) => c && c.length > 0) : [];
    const pauseSamples = Math.max(0, Math.floor((sampleRate * pauseMs) / 1000));

    let totalSamples = 0;
    for (let i = 0; i < chunks.length; i++) {
      totalSamples += chunks[i].length;
      if (i < chunks.length - 1 && pauseSamples > 0) {
        totalSamples += pauseSamples;
      }
    }

    // Merge into a single contiguous mono Int16Array so frame boundaries align cleanly
    const merged = new Int16Array(totalSamples);
    let cursor = 0;
    for (let i = 0; i < chunks.length; i++) {
      merged.set(chunks[i], cursor);
      cursor += chunks[i].length;
      if (i < chunks.length - 1 && pauseSamples > 0) {
        cursor += pauseSamples; // zero-filled silence
      }
    }

    const mp3Encoder = new lame.Mp3Encoder(1, sampleRate, 128);
    const mp3Data = [];
    const frameSize = 1152;

    for (let i = 0; i < merged.length; i += frameSize) {
      const slice = merged.subarray(i, Math.min(i + frameSize, merged.length));
      const encoded = mp3Encoder.encodeBuffer(slice);
      if (encoded && encoded.length > 0) {
        mp3Data.push(new Uint8Array(encoded));
      }
    }

    const flushed = mp3Encoder.flush();
    if (flushed && flushed.length > 0) {
      mp3Data.push(new Uint8Array(flushed));
    }

    const blob = new Blob(mp3Data, { type: 'audio/mpeg' });
    const durationSec = sampleRate > 0 ? totalSamples / sampleRate : 0;
    const sizeMB = Number((blob.size / (1024 * 1024)).toFixed(2));

    return {
      blob,
      durationSec,
      sizeMB,
    };
  }

  // ===== SRT Subtitle Helpers =====

  /**
   * Formats seconds as SRT timestamp "HH:MM:SS,mmm".
   * @param {number} totalSeconds
   * @returns {string}
   */
  function formatSrtTimestamp(totalSeconds) {
    const safeMs = Math.max(0, Math.round(totalSeconds * 1000));
    const ms = safeMs % 1000;
    const totalSec = Math.floor(safeMs / 1000);
    const sec = totalSec % 60;
    const totalMin = Math.floor(totalSec / 60);
    const min = totalMin % 60;
    const hrs = Math.floor(totalMin / 60);

    return (
      String(hrs).padStart(2, '0') + ':' +
      String(min).padStart(2, '0') + ':' +
      String(sec).padStart(2, '0') + ',' +
      String(ms).padStart(3, '0')
    );
  }

  /**
   * Counts whitespace-separated words in a string.
   * @param {string} str
   * @returns {number}
   */
  function countWords(str) {
    const trimmed = str.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  /**
   * Splits a single long sentence into readable subtitle cues (~12–18 words or ~65 chars max).
   * Supports both Latin (space-delimited) and Burmese (Myanmar script with ၊ / zero-width breaks).
   * @param {string} sentence
   * @param {number} [maxChars=65]
   * @param {number} [maxWords=16]
   * @returns {string[]}
   */
  function splitLongSentenceIntoCues(sentence, maxChars = 65, maxWords = 16) {
    const cues = [];
    let remaining = sentence.trim();

    while (remaining) {
      const words = countWords(remaining);
      if (remaining.length <= maxChars && words <= maxWords) {
        cues.push(remaining);
        break;
      }

      // Determine hard ceiling by both char count and word count
      let limit = Math.min(remaining.length, maxChars);

      if (words > maxWords) {
        // Find index after the maxWords-th word
        const wordMatches = [...remaining.matchAll(/\S+/g)];
        if (wordMatches.length > maxWords) {
          const wordCut = wordMatches[maxWords - 1].index + wordMatches[maxWords - 1][0].length;
          limit = Math.min(limit, wordCut);
        }
      }

      const slice = remaining.slice(0, limit);
      let cut = -1;

      // Prefer natural clause boundaries near the second half of the slice
      const preferredDelims = ['၊', ', ', '; ', ': ', ' — ', ' - '];
      for (const delim of preferredDelims) {
        const idx = slice.lastIndexOf(delim);
        if (idx >= Math.floor(limit * 0.4)) {
          cut = idx + delim.length;
          break;
        }
      }

      // Next prefer whitespace or zero-width space
      if (cut === -1) {
        for (const delim of [' ', '\u200B']) {
          const idx = slice.lastIndexOf(delim);
          if (idx >= Math.floor(limit * 0.35)) {
            cut = idx + delim.length;
            break;
          }
        }
      }

      // Hard fallback for unspaced scripts (e.g. long Burmese clauses without spaces)
      if (cut === -1) {
        cut = limit;
      }

      const head = remaining.slice(0, cut).trim();
      if (head) cues.push(head);
      remaining = remaining.slice(cut).trim();
    }

    return cues;
  }

  /**
   * Splits a chunk's text into clean subtitle cues by sentence boundaries (။ . ! ? newlines)
   * and wraps long sentences to ~12–18 words or ~65 chars max per cue.
   * @param {string} chunkText
   * @returns {string[]}
   */
  function splitChunkTextIntoCues(chunkText) {
    const cleaned = String(chunkText || '').replace(/\r\n/g, '\n').trim();
    if (!cleaned) return [];

    // Split on newlines first, then sentences ending with ။, ., !, ?, 。, ！, ？
    const rawLines = cleaned.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const rawCues = [];

    for (const line of rawLines) {
      const sentences = line.match(/[^။.!?。！？]+[။.!?。！？]*/g) || [line];
      for (const sent of sentences) {
        const s = sent.trim();
        if (!s) continue;
        const subCues = splitLongSentenceIntoCues(s, 65, 16);
        for (const sc of subCues) {
          if (sc) rawCues.push(sc);
        }
      }
    }

    // Merge very tiny orphan cues (<= 14 chars) with neighbor if combined stays within limits
    const merged = [];
    for (const cue of rawCues) {
      if (
        merged.length > 0 &&
        cue.length <= 14 &&
        merged[merged.length - 1].length + 1 + cue.length <= 65 &&
        countWords(merged[merged.length - 1]) + countWords(cue) <= 16
      ) {
        merged[merged.length - 1] = `${merged[merged.length - 1]} ${cue}`;
      } else {
        merged.push(cue);
      }
    }

    return merged;
  }

  /**
   * Builds a valid UTF-8 .srt subtitle string from chunk records.
   * Each item in chunkRecords has { text, durationSec }.
   * Allocates duration proportionally across each chunk's real durationSec
   * and advances timestamps by pauseMs / 1000 between chunks.
   *
   * @param {Array<{ text: string, durationSec: number }>} chunkRecords
   * @param {number} [pauseMs=180]
   * @returns {string}
   */
  function buildSrt(chunkRecords, pauseMs = 180) {
    if (!Array.isArray(chunkRecords) || chunkRecords.length === 0) {
      return '';
    }

    const pauseSec = Math.max(0, Number(pauseMs) || 0) / 1000;
    const srtBlocks = [];
    let cueIndex = 1;
    let cursorSec = 0;

    for (let i = 0; i < chunkRecords.length; i++) {
      const rec = chunkRecords[i] || {};
      const chunkDur = Math.max(0, Number(rec.durationSec) || 0);
      const cues = splitChunkTextIntoCues(rec.text);

      if (cues.length > 0 && chunkDur > 0) {
        // Weight each cue by non-whitespace character length
        const weights = cues.map((c) => Math.max(1, c.replace(/\s+/g, '').length));
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);

        let localOffset = 0;
        for (let j = 0; j < cues.length; j++) {
          const isLast = j === cues.length - 1;
          const cueDur = isLast
            ? Math.max(0.05, chunkDur - localOffset)
            : (chunkDur * weights[j]) / totalWeight;

          const startSec = cursorSec + localOffset;
          const endSec = isLast ? cursorSec + chunkDur : startSec + cueDur;

          srtBlocks.push(
            `${cueIndex}\n` +
            `${formatSrtTimestamp(startSec)} --> ${formatSrtTimestamp(Math.max(startSec + 0.05, endSec))}\n` +
            `${cues[j]}`
          );

          cueIndex++;
          localOffset += cueDur;
        }
      }

      cursorSec += chunkDur;
      if (i < chunkRecords.length - 1) {
        cursorSec += pauseSec;
      }
    }

    return srtBlocks.length ? `${srtBlocks.join('\n\n')}\n` : '';
  }

  global.AudioEngine = {
    base64ToUint8Array,
    extractPcmFromBytes,
    polishPcm,
    buildWavBlobFromPcmChunks,
    encodeMp3FromPcmChunks,
    buildSrt,
  };
})(typeof window !== 'undefined' ? window : globalThis);
