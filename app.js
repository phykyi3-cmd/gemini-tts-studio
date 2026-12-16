/**
 * Gemini TTS Studio — Unlimited Text-to-Speech Client
 * Uses Gemini 3.8 TTS (v1beta/interactions) directly from the browser.
 * Handles unlimited text via smart sentence/paragraph chunking + lossless WAV PCM stitching.
 */

// ===== Voice Catalog (Gemini Prebuilt Voices) =====
const VOICES = [
  { id: 'Puck',       gender: 'male',   my: 'သွက်လက်တက်ကြွ · ပုံပြောသံ',     en: 'Upbeat, energetic storyteller' },
  { id: 'Charon',     gender: 'male',   my: 'တည်ငြိမ်နက်ရှိုင်း · ဗဟုသုတ',    en: 'Deep, calm, informative' },
  { id: 'Fenrir',     gender: 'male',   my: 'အားမာန်ပါ · စိတ်လှုပ်ရှားဖွယ်',   en: 'Bold, excitable, dramatic' },
  { id: 'Orus',       gender: 'male',   my: 'ခိုင်မာလေးနက် · မှတ်တမ်းသံ',     en: 'Firm, authoritative narrator' },
  { id: 'Enceladus',  gender: 'male',   my: 'နူးညံ့သိမ်မွေ့ · ရုပ်ရှင်ဆန်',    en: 'Soft, breathy, cinematic' },
  { id: 'Iapetus',    gender: 'male',   my: 'ကြည်လင်ပြတ်သား · ရှင်းလင်း',    en: 'Clear, crisp delivery' },
  { id: 'Umbriel',    gender: 'male',   my: 'ဖော်ရွေနွေးထွေး · အေးဆေး',      en: 'Easy-going, warm tone' },
  { id: 'Algieba',    gender: 'male',   my: 'ချောမွေ့ညက်ညော · ပရော်ဖက်ရှင်နယ်', en: 'Smooth, polished voice' },
  { id: 'Algenib',    gender: 'male',   my: 'ရင့်ကျက်တည်ကြည် · ဩဇာရှိ',       en: 'Gravelly, mature authority' },
  { id: 'Kore',       gender: 'female', my: 'ကြည်လင်ခိုင်မာ · ယုံကြည်မှုရှိ',   en: 'Firm, clear, confident' },
  { id: 'Aoede',      gender: 'female', my: 'သဘာဝကျကျ · ဖော်ရွေသွက်လက်',     en: 'Breezy, friendly, natural' },
  { id: 'Zephyr',     gender: 'female', my: 'တောက်ပရွှင်လန်း · လန်းဆန်း',     en: 'Bright, lively, cheerful' },
  { id: 'Leda',       gender: 'female', my: 'နုပျိုသွက်လက် · ခံစားချက်ပါ',     en: 'Youthful, expressive' },
  { id: 'Callirrhoe', gender: 'female', my: 'အေးဆေးညင်သာ · နားဝင်ချို',       en: 'Easy-going, gentle' },
  { id: 'Autonoe',    gender: 'female', my: 'နွေးထွေးတောက်ပ · ကြည်လင်',       en: 'Bright, warm presence' },
  { id: 'Despina',    gender: 'female', my: 'ညက်ညောနားဝင်ချို · ငြိမ်းချမ်း',   en: 'Smooth, soothing tone' },
  { id: 'Erinome',    gender: 'female', my: 'သတင်းကြေညာသံ · ပြတ်သား',       en: 'Clear, broadcast anchor' },
  { id: 'Sulafat',    gender: 'female', my: 'ပုံပြောသံ · နွေးထွေးစွဲဆောင်',    en: 'Warm, engaging narrator' },
];

const STYLE_PROMPTS = {
  natural: 'Speak naturally, clearly, and expressively at a comfortable conversational pace.',
  storyteller: 'Energetic, charismatic YouTube storyteller with engaging pacing and vivid intonation.',
  news: 'Clear, poised, authoritative broadcast news anchor delivery with crisp articulation.',
  comedy: 'Lively, witty, playful comedic delivery with punchy timing and expressive contrast.',
  calm: 'Warm, calm, soothing, and gentle voice with relaxed, comforting pacing.',
  dramatic: 'Cinematic, suspenseful, emotionally rich dramatic narration with weight and presence.',
};

// ===== Translations (Burmese + English) =====
const I18N = {
  my: {
    subtitle: 'စာလုံးရေ အကန့်အသတ်မရှိ အသံပြောင်းစက်',
    statusDisconnected: 'API Key မထည့်ရသေးပါ',
    statusConnected: 'API Key ချိတ်ဆက်ပြီး',
    apiTitle: 'Google AI Studio API Key ချိတ်ဆက်ရန်',
    apiDesc: 'သင့် API Key ကို သင့် Browser ထဲမှာပဲ သိမ်းထားပြီး Google API ဆီ တိုက်ရိုက်ချိတ်ဆက်ပေးပါတယ်။',
    step1: 'အောက်က ခလုတ်ကိုနှိပ်ပြီး Google AI Studio သို့သွားပါ',
    step2: '"Create API key" နှိပ်ပြီး Key ကို Copy ကူးပါ',
    step3: 'ဒီ App ထဲပြန်လာပြီး Paste ခလုတ်နှိပ်လိုက်ရုံပါပဲ',
    getApiKeyBtn: 'Google AI Studio မှ API Key ယူရန်',
    pasteBtn: 'Paste',
    clearBtn: 'ဖျက်ရန်',
    scriptTitle: 'အသံပြောင်းလိုသော စာသားထည့်ပါ',
    scriptDesc: 'စာလုံးရေ ဘယ်လောက်များများ အလိုအလျောက် အပိုင်းခွဲပြီး တစ်ဖိုင်တည်း ပြန်ပေါင်းပေးပါမယ်။',
    uploadTxt: '.txt ဖိုင်တင်ရန်',
    sampleBtn: 'နမူနာစာသား',
    charsLabel: 'စာလုံးရေ',
    wordsLabel: 'စကားလုံး',
    chunksLabel: 'အပိုင်း (Chunks)',
    estLabel: 'ခန့်မှန်းကြာချိန်',
    cancelBtn: 'ရပ်တန့်ရန်',
    resumeBtn: 'ကျန်အပိုင်း ဆက်ထုတ်ရန်',
    generateBtn: 'အသံဖိုင် ထုတ်မည်',
    generatingBtn: 'အသံထုတ်နေပါသည်...',
    readyBadge: 'အသင့်ဖြစ်ပါပြီ',
    downloadBtn: 'အသံဖိုင် Download ဆွဲရန် (.wav)',
    historyTitle: 'ထုတ်ထားပြီးသော အသံဖိုင်များ',
    voiceTitle: 'အသံရွေးချယ်ရန်',
    voiceDesc: 'ကြိုက်နှစ်သက်ရာ အသံအမျိုးအစားကို ရွေးပါ',
    previewBtn: 'အသံစမ်းရန်',
    filterAll: 'အားလုံး (18)',
    filterMale: 'အမျိုးသား',
    filterFemale: 'အမျိုးသမီး',
    settingsTitle: 'အသံဟန် နှင့် စနစ်ချိန်ညှိချက်',
    styleLabel: 'ပြောဟန် (Speaking Style)',
    styleNatural: 'သဘာဝအတိုင်း ကြည်လင်ပြတ်သားစွာ (Natural)',
    styleStory: 'YouTube ပုံပြောဟန် (Charismatic Storyteller)',
    styleNews: 'သတင်းကြေညာဟန် (News Anchor)',
    styleComedy: 'ဟာသသွက်သွက် (Energetic Comedy)',
    styleCalm: 'အေးအေးဆေးဆေး နူးညံ့စွာ (Calm & Warm)',
    styleDramatic: 'ရင်ခုန်စိတ်လှုပ်ရှားဖွယ် (Dramatic Cinema)',
    styleCustom: 'ကိုယ်တိုင်ရေးသတ်မှတ်မည် (Custom)',
    customStyleLabel: 'ကိုယ်ပိုင် Style ညွှန်ကြားချက်',
    modelLabel: 'Gemini TTS Model',
    chunkSizeLabel: 'တစ်ပိုင်း စာလုံးရေ',
    pauseLabel: 'အပိုင်းကြား ခဏရပ်',
    toastKeySaved: 'API Key သိမ်းဆည်းပြီးပါပြီ!',
    toastKeyCleared: 'API Key ဖျက်လိုက်ပါပြီ',
    toastPasteFail: 'Clipboard မှ Paste မလုပ်နိုင်ပါ — Ctrl+V / Cmd+V ဖြင့် ထည့်ပေးပါ',
    errNoKey: 'ကျေးဇူးပြု၍ အပေါ်တွင် Google AI Studio API Key အရင်ထည့်ပေးပါ။',
    errNoText: 'အသံပြောင်းလိုသော စာသား အရင်ထည့်ပေးပါ။',
    returningHint: 'Google AI Studio မှ Key ကို Copy ကူးပြီးပြီဆိုရင် Paste ခလုတ်ကို နှိပ်လိုက်ပါ!',
  },
  en: {
    subtitle: 'Unlimited Text-to-Speech Powered by Google Gemini',
    statusDisconnected: 'API Key Not Set',
    statusConnected: 'API Key Connected',
    apiTitle: 'Connect Google AI Studio API Key',
    apiDesc: 'Your API key is stored locally in your browser and sent directly to Google Gemini API.',
    step1: 'Click the button below to open Google AI Studio',
    step2: 'Click "Create API key" and copy your key',
    step3: 'Come back here and click Paste to start generating',
    getApiKeyBtn: 'Get API Key from Google AI Studio',
    pasteBtn: 'Paste',
    clearBtn: 'Clear',
    scriptTitle: 'Enter Text to Convert to Speech',
    scriptDesc: 'Paste any length of text — it automatically splits into smart chunks and merges into one seamless audio file.',
    uploadTxt: 'Upload .txt',
    sampleBtn: 'Sample Text',
    charsLabel: 'Characters',
    wordsLabel: 'Words',
    chunksLabel: 'Chunks',
    estLabel: 'Est. Length',
    cancelBtn: 'Stop',
    resumeBtn: 'Resume Remaining',
    generateBtn: 'Generate Speech',
    generatingBtn: 'Generating...',
    readyBadge: 'Ready',
    downloadBtn: 'Download Audio (.wav)',
    historyTitle: 'Generated Audio History',
    voiceTitle: 'Choose Voice',
    voiceDesc: 'Select your preferred speaker voice',
    previewBtn: 'Test Voice',
    filterAll: 'All (18)',
    filterMale: 'Male',
    filterFemale: 'Female',
    settingsTitle: 'Style & Engine Settings',
    styleLabel: 'Speaking Style',
    styleNatural: 'Natural & Clear',
    styleStory: 'YouTube Storyteller',
    styleNews: 'Broadcast News Anchor',
    styleComedy: 'Energetic Comedy',
    styleCalm: 'Calm & Soothing',
    styleDramatic: 'Dramatic Cinema',
    styleCustom: 'Custom Style Instruction',
    customStyleLabel: 'Custom Style Prompt',
    modelLabel: 'Gemini TTS Model',
    chunkSizeLabel: 'Chunk Size',
    pauseLabel: 'Chunk Pause',
    toastKeySaved: 'API Key saved!',
    toastKeyCleared: 'API Key cleared',
    toastPasteFail: 'Clipboard access blocked — press Ctrl+V / Cmd+V in the box',
    errNoKey: 'Please enter your Google AI Studio API Key above first.',
    errNoText: 'Please enter some text to convert to speech.',
    returningHint: 'Welcome back! Click the highlighted Paste button to insert your copied API Key.',
  },
};

const SAMPLE_TEXTS = {
  my: `မင်္ဂလာပါ! Gemini TTS Studio မှ ကြိုဆိုပါတယ်။

ဒီ Application မှာ စာလုံးရေ ဘယ်လောက်ပဲ ထည့်ထည့် အလိုအလျောက် အပိုင်းလေးတွေ ခွဲပြီး ကြည်လင်ပြတ်သားတဲ့ အသံဖိုင် တစ်ဖိုင်တည်းအဖြစ် ပြန်ပေါင်းထုတ်ပေးနိုင်ပါတယ်။ ကြိုက်နှစ်သက်ရာ အသံအမျိုးအစားကို ရွေးချယ်ပြီး ချက်ချင်း Download ဆွဲလို့ရပါပြီ။`,
  en: `Welcome to Gemini TTS Studio!

You can paste a single sentence or an entire ten-thousand-word script. The app automatically splits your text at natural sentence boundaries, synthesizes every part with Gemini 3.8 TTS, and stitches everything into one seamless downloadable WAV file.`,
};

// ===== App State =====
const state = {
  lang: localStorage.getItem('gtts_lang') || 'my',
  apiKey: localStorage.getItem('gtts_api_key') || '',
  selectedVoice: localStorage.getItem('gtts_voice') || 'Puck',
  genderFilter: 'all',
  isGenerating: false,
  abortController: null,
  wentToStudio: false,
  currentWavBlob: null,
  currentWavUrl: null,
  currentFilename: 'gemini-tts.wav',
  currentWaveformPeaks: [],
  history: [],
  // Resume state if a long job stops partway
  pendingJob: null,
};

// ===== DOM Elements =====
const $ = (id) => document.getElementById(id);

const els = {
  apiCard: $('apiCard'),
  apiCardBody: $('apiCardBody'),
  toggleApiCardBtn: $('toggleApiCardBtn'),
  apiStatusPill: $('apiStatusPill'),
  apiStatusText: $('apiStatusText'),
  getApiKeyBtn: $('getApiKeyBtn'),
  apiKeyInput: $('apiKeyInput'),
  toggleKeyVisBtn: $('toggleKeyVisBtn'),
  pasteKeyBtn: $('pasteKeyBtn'),
  clearKeyBtn: $('clearKeyBtn'),
  apiHintMsg: $('apiHintMsg'),

  langMy: $('langMy'),
  langEn: $('langEn'),

  textInput: $('textInput'),
  txtFileInput: $('txtFileInput'),
  sampleTextBtn: $('sampleTextBtn'),
  clearTextBtn: $('clearTextBtn'),
  charCount: $('charCount'),
  wordCount: $('wordCount'),
  chunkCount: $('chunkCount'),
  estDuration: $('estDuration'),

  generateBtn: $('generateBtn'),
  generateBtnText: $('generateBtnText'),
  cancelBtn: $('cancelBtn'),
  resumeBtn: $('resumeBtn'),
  progressPanel: $('progressPanel'),
  progressLabel: $('progressLabel'),
  progressPercent: $('progressPercent'),
  progressFill: $('progressFill'),
  progressDetail: $('progressDetail'),
  progressTimer: $('progressTimer'),
  errorBanner: $('errorBanner'),

  playerCard: $('playerCard'),
  audioTitle: $('audioTitle'),
  audioSpecs: $('audioSpecs'),
  downloadWavBtn: $('downloadWavBtn'),
  waveformCanvas: $('waveformCanvas'),
  playPauseBtn: $('playPauseBtn'),
  playIcon: $('playIcon'),
  pauseIcon: $('pauseIcon'),
  currentTime: $('currentTime'),
  totalTime: $('totalTime'),
  seekSlider: $('seekSlider'),
  speedSelect: $('speedSelect'),
  audioEl: $('audioEl'),

  historyCard: $('historyCard'),
  historyCount: $('historyCount'),
  historyList: $('historyList'),

  voiceGrid: $('voiceGrid'),
  previewVoiceBtn: $('previewVoiceBtn'),
  stylePresetSelect: $('stylePresetSelect'),
  customStyleWrap: $('customStyleWrap'),
  customStyleInput: $('customStyleInput'),
  modelSelect: $('modelSelect'),
  chunkSizeSelect: $('chunkSizeSelect'),
  pauseMsSelect: $('pauseMsSelect'),

  toast: $('toast'),
};

// ===== Utility Functions =====
function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3000);
}

function showError(msg) {
  if (!msg) {
    els.errorBanner.classList.add('hidden');
    els.errorBanner.textContent = '';
  } else {
    els.errorBanner.textContent = msg;
    els.errorBanner.classList.remove('hidden');
  }
}

function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(id);
        reject(new DOMException('Aborted', 'AbortError'));
      }, { once: true });
    }
  });
}

// ===== Smart Unlimited Text Chunker =====
/**
 * Splits arbitrarily long text (English, Burmese, CJK, etc.) into clean chunks
 * under maxChars, respecting paragraphs, sentence endings (။ . ! ? 。), and spaces.
 */
function splitTextIntoChunks(rawText, maxChars = 1400) {
  const text = rawText.replace(/\r\n/g, '\n').trim();
  if (!text) return [];
  if (text.length <= maxChars) return [text];

  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks = [];
  let current = '';

  const flush = () => {
    if (current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
  };

  for (const para of paragraphs) {
    if (para.length <= maxChars) {
      if (current && current.length + 2 + para.length > maxChars) {
        flush();
      }
      current = current ? `${current}\n\n${para}` : para;
      continue;
    }

    // Paragraph is longer than maxChars -> split into sentences (Burmese ။, Latin .!?, CJK 。！？, or single newlines)
    flush();
    const sentences = para.match(/[^။.!?。！？\n]+[။.!?。！？\n]*/g) || [para];

    for (const sent of sentences) {
      const s = sent.trim();
      if (!s) continue;

      if (s.length <= maxChars) {
        if (current && current.length + 1 + s.length > maxChars) {
          flush();
        }
        current = current ? `${current} ${s}` : s;
      } else {
        // Extremely long single sentence without punctuation -> split on commas/၊ or spaces or hard limit
        flush();
        let remaining = s;
        while (remaining.length > maxChars) {
          let cut = -1;
          const slice = remaining.slice(0, maxChars);
          // Prefer Burmese comma ၊, Latin comma, or space near the end
          for (const delim of ['၊', ', ', ' ', '‌']) {
            const idx = slice.lastIndexOf(delim);
            if (idx > maxChars * 0.45) {
              cut = idx + delim.length;
              break;
            }
          }
          if (cut === -1) cut = maxChars;
          chunks.push(remaining.slice(0, cut).trim());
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

// ===== PCM & WAV Audio Decoding + Lossless Stitching =====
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
 * Extracts raw 16-bit PCM Int16Array + sampleRate + channels from either WAV or raw L16 PCM bytes.
 */
async function extractPcmFromBytes(bytes, mimeType = '') {
  // Check RIFF/WAVE header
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
            pcm: new Int16Array(pcmBytes.buffer, pcmBytes.byteOffset, Math.floor(pcmBytes.byteLength / 2)),
            sampleRate,
            numChannels,
          };
        }
      }
      offset += 8 + chunkSize + (chunkSize % 2);
    }
  }

  // Raw PCM (e.g. audio/L16;codec=pcm;rate=24000 or audio/pcm)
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

  // Fallback for compressed audio (MP3/OGG/etc.) via Web Audio API
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  try {
    const decoded = await audioCtx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    const channelData = decoded.getChannelData(0);
    const pcm = new Int16Array(channelData.length);
    for (let i = 0; i < channelData.length; i++) {
      const s = Math.max(-1, Math.min(1, channelData[i]));
      pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return { pcm, sampleRate: decoded.sampleRate, numChannels: 1 };
  } finally {
    await audioCtx.close();
  }
}

/**
 * Encodes an array of Int16Array PCM chunks into a single valid WAV Blob with optional silence gaps.
 */
function buildWavBlobFromPcmChunks(pcmChunks, sampleRate = 24000, numChannels = 1, pauseMs = 180) {
  const pauseSamples = Math.floor((sampleRate * pauseMs) / 1000) * numChannels;
  let totalSamples = 0;
  for (let i = 0; i < pcmChunks.length; i++) {
    totalSamples += pcmChunks[i].length;
    if (i < pcmChunks.length - 1 && pauseSamples > 0) {
      totalSamples += pauseSamples;
    }
  }

  const dataByteLength = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true);  // AudioFormat = PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true); // ByteRate
  view.setUint16(32, numChannels * 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  const outPcm = new Int16Array(buffer, 44, totalSamples);
  let cursor = 0;
  for (let i = 0; i < pcmChunks.length; i++) {
    outPcm.set(pcmChunks[i], cursor);
    cursor += pcmChunks[i].length;
    if (i < pcmChunks.length - 1 && pauseSamples > 0) {
      cursor += pauseSamples; // Already zero-filled (silence)
    }
  }

  // Compute waveform peaks for visualization (140 bars)
  const barCount = 140;
  const step = Math.max(1, Math.floor(totalSamples / barCount));
  const peaks = [];
  for (let b = 0; b < barCount; b++) {
    const start = b * step;
    const end = Math.min(start + step, totalSamples);
    let maxVal = 0;
    for (let i = start; i < end; i += Math.max(1, Math.floor((end - start) / 64))) {
      const v = Math.abs(outPcm[i]) / 32768;
      if (v > maxVal) maxVal = v;
    }
    peaks.push(Math.max(0.06, Math.min(1, maxVal)));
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

// ===== Gemini 3.8 TTS API Call =====
async function callGeminiTts({ apiKey, text, voice, style, model, signal }) {
  const payload = {
    model,
    input: [
      {
        type: 'user_input',
        content: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: style || STYLE_PROMPTS.natural,
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice }],
    },
  };

  let lastErr = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const resp = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(payload),
      signal,
    });

    if (resp.ok) {
      const body = await resp.json();
      // Parse steps -> content first, fallback to outputs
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
    let parsedMsg = errText;
    try {
      const j = JSON.parse(errText);
      parsedMsg = j?.error?.message || errText;
    } catch (_) {}

    // Retry transient rate-limit / server errors
    if ([429, 500, 503, 504].includes(resp.status) && attempt < 4) {
      lastErr = new Error(`HTTP ${resp.status}: ${parsedMsg}`);
      const backoffMs = resp.status === 429 ? 3500 * attempt : 2000 * attempt;
      await sleep(backoffMs, signal);
      continue;
    }

    if (resp.status === 400 || resp.status === 401 || resp.status === 403) {
      throw new Error(
        state.lang === 'my'
          ? `API Key မမှန်ကန်ပါ သို့မဟုတ် ခွင့်ပြုချက်မရှိပါ (HTTP ${resp.status}): ${parsedMsg}`
          : `Invalid or unauthorized API Key (HTTP ${resp.status}): ${parsedMsg}`
      );
    }

    throw new Error(`HTTP ${resp.status}: ${parsedMsg}`);
  }

  throw lastErr || new Error('TTS request failed after retries.');
}

// ===== UI Rendering =====
function applyLanguage() {
  document.documentElement.lang = state.lang;
  els.langMy.classList.toggle('active', state.lang === 'my');
  els.langEn.classList.toggle('active', state.lang === 'en');

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (key) node.textContent = t(key);
  });

  els.apiKeyInput.placeholder =
    state.lang === 'my'
      ? 'AIzaSy... (API Key ကို ဒီမှာ Paste ချပါ)'
      : 'AIzaSy... (Paste your Google AI Studio API Key)';

  els.textInput.placeholder =
    state.lang === 'my'
      ? 'ဒီနေရာမှာ မြန်မာစာ သို့မဟုတ် အင်္ဂလိပ်စာ စာလုံးရေ အကန့်အသတ်မရှိ ရေးထည့် သို့မဟုတ် Copy Paste ချလိုက်ပါ...'
      : 'Type or paste unlimited text here (Burmese, English, or any language)...';

  updateApiStatusUI();
  renderVoices();
}

function updateApiStatusUI() {
  const hasKey = state.apiKey.trim().length > 10;
  els.apiStatusPill.classList.toggle('connected', hasKey);
  els.apiStatusPill.classList.toggle('disconnected', !hasKey);
  els.apiStatusText.textContent = hasKey ? t('statusConnected') : t('statusDisconnected');
  if (hasKey) {
    els.pasteKeyBtn.classList.remove('btn-pulse');
    els.apiHintMsg.classList.add('hidden');
  }
}

function renderVoices() {
  els.voiceGrid.innerHTML = '';
  const filtered = VOICES.filter((v) =>
    state.genderFilter === 'all' ? true : v.gender === state.genderFilter
  );

  for (const v of filtered) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `voice-item${state.selectedVoice === v.id ? ' selected' : ''}`;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', String(state.selectedVoice === v.id));

    const genderLabel =
      v.gender === 'male'
        ? state.lang === 'my' ? 'ကျား' : 'Male'
        : state.lang === 'my' ? 'မ' : 'Female';

    btn.innerHTML = `
      <div class="voice-item-top">
        <span class="voice-name">${v.id}</span>
        <span class="gender-tag ${v.gender}">${genderLabel}</span>
      </div>
      <div class="voice-desc">${state.lang === 'my' ? v.my : v.en}</div>
    `;

    btn.addEventListener('click', () => {
      state.selectedVoice = v.id;
      localStorage.setItem('gtts_voice', v.id);
      renderVoices();
    });

    els.voiceGrid.appendChild(btn);
  }
}

function updateTextStats() {
  const text = els.textInput.value;
  localStorage.setItem('gtts_draft_text', text);

  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const maxChunk = parseInt(els.chunkSizeSelect.value, 10) || 1400;
  const chunks = splitTextIntoChunks(text, maxChunk);

  // Rough speaking estimate: ~13 chars/sec across Burmese & English
  const estSec = Math.round(chars / 13);

  els.charCount.textContent = chars.toLocaleString();
  els.wordCount.textContent = words.toLocaleString();
  els.chunkCount.textContent = chunks.length.toLocaleString();
  els.estDuration.textContent = formatTime(estSec);
}

function getSelectedStylePrompt() {
  const preset = els.stylePresetSelect.value;
  if (preset === 'custom') {
    return els.customStyleInput.value.trim() || STYLE_PROMPTS.natural;
  }
  return STYLE_PROMPTS[preset] || STYLE_PROMPTS.natural;
}

// ===== Waveform Visualization =====
function drawWaveform(progressRatio = 0) {
  const canvas = els.waveformCanvas;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;

  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const peaks = state.currentWaveformPeaks;
  if (!peaks.length) return;

  const barCount = peaks.length;
  const gap = 2;
  const barW = Math.max(2, (w - gap * (barCount - 1)) / barCount);

  for (let i = 0; i < barCount; i++) {
    const x = i * (barW + gap);
    const barH = Math.max(4, peaks[i] * (h - 10));
    const y = (h - barH) / 2;
    const isPlayed = i / barCount <= progressRatio;

    ctx.fillStyle = isPlayed ? '#6366f1' : 'rgba(154, 164, 184, 0.32)';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 2);
    ctx.fill();
  }
}

// ===== Load Audio Into Player + History =====
function loadAudioOutput({ blob, durationSec, sampleRate, peaks, voice, title, addToHistory = true }) {
  if (state.currentWavUrl) {
    // Keep URLs in history alive; only revoke if not in history
  }
  const url = URL.createObjectURL(blob);
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `gemini-tts-${voice.toLowerCase()}-${ts}.wav`;

  state.currentWavBlob = blob;
  state.currentWavUrl = url;
  state.currentFilename = filename;
  state.currentWaveformPeaks = peaks;

  els.audioEl.src = url;
  els.audioEl.playbackRate = parseFloat(els.speedSelect.value) || 1;
  els.audioTitle.textContent = title || `${voice} · Speech Audio`;
  const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);
  els.audioSpecs.textContent = `WAV · ${(sampleRate / 1000).toFixed(0)} kHz · ${formatTime(durationSec)} · ${sizeMB} MB`;
  els.totalTime.textContent = formatTime(durationSec);
  els.currentTime.textContent = '0:00';
  els.seekSlider.value = 0;

  els.playerCard.classList.remove('hidden');
  els.playIcon.classList.remove('hidden');
  els.pauseIcon.classList.add('hidden');

  requestAnimationFrame(() => drawWaveform(0));

  if (addToHistory) {
    state.history.unshift({
      id: Date.now(),
      title: title || `${voice} (${formatTime(durationSec)})`,
      voice,
      durationSec,
      sizeMB,
      url,
      filename,
      peaks,
      sampleRate,
    });
    if (state.history.length > 12) {
      const removed = state.history.pop();
      URL.revokeObjectURL(removed.url);
    }
    renderHistory();
  }
}

function renderHistory() {
  if (!state.history.length) {
    els.historyCard.classList.add('hidden');
    return;
  }
  els.historyCard.classList.remove('hidden');
  els.historyCount.textContent = String(state.history.length);
  els.historyList.innerHTML = '';

  for (const item of state.history) {
    const row = document.createElement('div');
    row.className = 'history-item';
    row.innerHTML = `
      <div class="history-item-info">
        <div class="history-item-title">${escapeHtml(item.title)}</div>
        <div class="history-item-meta">${item.voice} · ${formatTime(item.durationSec)} · ${item.sizeMB} MB</div>
      </div>
      <div class="history-item-actions">
        <button class="btn btn-secondary btn-sm" data-action="play" type="button">Play</button>
        <a class="btn btn-ghost btn-sm" href="${item.url}" download="${item.filename}">WAV ↓</a>
      </div>
    `;
    row.querySelector('[data-action="play"]').addEventListener('click', () => {
      state.currentWavUrl = item.url;
      state.currentFilename = item.filename;
      state.currentWaveformPeaks = item.peaks;
      els.audioEl.src = item.url;
      els.audioTitle.textContent = item.title;
      els.audioSpecs.textContent = `WAV · ${(item.sampleRate / 1000).toFixed(0)} kHz · ${formatTime(item.durationSec)} · ${item.sizeMB} MB`;
      els.playerCard.classList.remove('hidden');
      drawWaveform(0);
      els.audioEl.play().catch(() => {});
    });
    els.historyList.appendChild(row);
  }
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ===== Main Unlimited Speech Generation Flow =====
async function runGeneration(resumeFromPending = false) {
  showError('');
  const apiKey = state.apiKey.trim();
  if (!apiKey) {
    showError(t('errNoKey'));
    els.apiCard.classList.remove('collapsed');
    els.apiCardBody.classList.remove('hidden');
    els.apiKeyInput.focus();
    return;
  }

  let job;
  if (resumeFromPending && state.pendingJob) {
    job = state.pendingJob;
  } else {
    const text = els.textInput.value.trim();
    if (!text) {
      showError(t('errNoText'));
      els.textInput.focus();
      return;
    }
    const maxChunk = parseInt(els.chunkSizeSelect.value, 10) || 1400;
    const chunks = splitTextIntoChunks(text, maxChunk);
    job = {
      chunks,
      pcmChunks: [],
      sampleRate: 24000,
      numChannels: 1,
      nextIndex: 0,
      voice: state.selectedVoice,
      style: getSelectedStylePrompt(),
      modelSetting: els.modelSelect.value,
      pauseMs: parseInt(els.pauseMsSelect.value, 10) || 0,
      snippet: text.slice(0, 48).replace(/\s+/g, ' '),
    };
    state.pendingJob = job;
  }

  state.isGenerating = true;
  state.abortController = new AbortController();
  const signal = state.abortController.signal;

  els.generateBtn.disabled = true;
  els.generateBtnText.textContent = t('generatingBtn');
  els.cancelBtn.classList.remove('hidden');
  els.resumeBtn.classList.add('hidden');
  els.progressPanel.classList.remove('hidden');

  const startTime = Date.now();
  const timerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    els.progressTimer.textContent = formatTime(elapsed);
  }, 500);

  try {
    const total = job.chunks.length;
    for (let i = job.nextIndex; i < total; i++) {
      const pct = Math.round((i / total) * 100);
      els.progressFill.style.width = `${Math.max(4, pct)}%`;
      els.progressPercent.textContent = `${pct}%`;
      els.progressLabel.textContent =
        state.lang === 'my'
          ? `အပိုင်း ${i + 1} / ${total} ကို အသံပြောင်းနေပါသည်...`
          : `Synthesizing chunk ${i + 1} of ${total}...`;

      const model =
        job.modelSetting === 'auto'
          ? i % 2 === 0
            ? 'gemini-3.8-flash-tts'
            : 'gemini-3.8-flash-lite-tts'
          : job.modelSetting;

      els.progressDetail.textContent = `${job.voice} · ${model} · ${job.chunks[i].length} chars`;

      const { bytes, mimeType } = await callGeminiTts({
        apiKey,
        text: job.chunks[i],
        voice: job.voice,
        style: job.style,
        model,
        signal,
      });

      const extracted = await extractPcmFromBytes(bytes, mimeType);
      job.pcmChunks.push(extracted.pcm);
      job.sampleRate = extracted.sampleRate;
      job.numChannels = extracted.numChannels;
      job.nextIndex = i + 1;

      const donePct = Math.round((job.nextIndex / total) * 100);
      els.progressFill.style.width = `${donePct}%`;
      els.progressPercent.textContent = `${donePct}%`;

      // Respect rate limit between chunks on multi-chunk jobs
      if (i < total - 1) {
        await sleep(1400, signal);
      }
    }

    // Stitch all PCM chunks into one lossless WAV file
    const stitched = buildWavBlobFromPcmChunks(
      job.pcmChunks,
      job.sampleRate,
      job.numChannels,
      job.pauseMs
    );

    loadAudioOutput({
      ...stitched,
      voice: job.voice,
      title: `${job.voice} · "${job.snippet}${job.snippet.length >= 48 ? '...' : ''}"`,
      addToHistory: true,
    });

    state.pendingJob = null;
    els.progressLabel.textContent =
      state.lang === 'my'
        ? `ပြီးဆုံးပါပြီ! (စုစုပေါင်း ${job.chunks.length} ပိုင်း ပေါင်းစပ်ပြီး)`
        : `Complete! Merged ${job.chunks.length} chunk(s).`;

    showToast(
      state.lang === 'my'
        ? 'အသံဖိုင် ထုတ်ပြီးပါပြီ! Download ဆွဲနိုင်ပါပြီ။'
        : 'Audio generated and ready to download!'
    );

    // Smooth scroll to player
    els.playerCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    if (err.name === 'AbortError') {
      showError(
        state.lang === 'my'
          ? `အသံထုတ်ခြင်းကို ရပ်တန့်လိုက်ပါပြီ (${job.nextIndex}/${job.chunks.length} ပိုင်း ပြီးစီးထားသည်)။`
          : `Generation stopped (${job.nextIndex}/${job.chunks.length} chunks completed).`
      );
    } else {
      showError(err.message || String(err));
    }

    // If at least 1 chunk succeeded, still let user download partial audio & resume remaining!
    if (job.pcmChunks.length > 0) {
      const partial = buildWavBlobFromPcmChunks(
        job.pcmChunks,
        job.sampleRate,
        job.numChannels,
        job.pauseMs
      );
      loadAudioOutput({
        ...partial,
        voice: job.voice,
        title: `${job.voice} (Partial ${job.nextIndex}/${job.chunks.length})`,
        addToHistory: false,
      });
      if (job.nextIndex < job.chunks.length) {
        els.resumeBtn.classList.remove('hidden');
      }
    }
  } finally {
    clearInterval(timerInterval);
    state.isGenerating = false;
    state.abortController = null;
    els.generateBtn.disabled = false;
    els.generateBtnText.textContent = t('generateBtn');
    els.cancelBtn.classList.add('hidden');
  }
}

// ===== Quick Voice Preview =====
async function previewSelectedVoice() {
  showError('');
  const apiKey = state.apiKey.trim();
  if (!apiKey) {
    showError(t('errNoKey'));
    els.apiCard.classList.remove('collapsed');
    els.apiCardBody.classList.remove('hidden');
    els.apiKeyInput.focus();
    return;
  }

  els.previewVoiceBtn.disabled = true;
  const origHtml = els.previewVoiceBtn.innerHTML;
  els.previewVoiceBtn.textContent = '...';

  try {
    const sampleLine =
      state.lang === 'my'
        ? `မင်္ဂလာပါ၊ ကျွန်တော်က ${state.selectedVoice} အသံပါ။ ဒီအသံနဲ့ စာသားတွေကို ကြည်လင်ပြတ်သားစွာ ဖတ်ပြပေးနိုင်ပါတယ်။`
        : `Hello! This is the ${state.selectedVoice} voice. I can read your scripts clearly and naturally.`;

    const { bytes, mimeType } = await callGeminiTts({
      apiKey,
      text: sampleLine,
      voice: state.selectedVoice,
      style: getSelectedStylePrompt(),
      model: 'gemini-3.8-flash-lite-tts',
    });

    const extracted = await extractPcmFromBytes(bytes, mimeType);
    const wav = buildWavBlobFromPcmChunks([extracted.pcm], extracted.sampleRate, extracted.numChannels, 0);
    const previewUrl = URL.createObjectURL(wav.blob);
    const audio = new Audio(previewUrl);
    audio.onended = () => URL.revokeObjectURL(previewUrl);
    await audio.play();
  } catch (err) {
    showError(err.message || String(err));
  } finally {
    els.previewVoiceBtn.disabled = false;
    els.previewVoiceBtn.innerHTML = origHtml;
  }
}

// ===== Event Wiring =====
function init() {
  // Restore saved API key & draft text
  if (state.apiKey) {
    els.apiKeyInput.value = state.apiKey;
  }
  const savedDraft = localStorage.getItem('gtts_draft_text');
  if (savedDraft) {
    els.textInput.value = savedDraft;
  }

  applyLanguage();
  updateTextStats();

  // Language switcher
  els.langMy.addEventListener('click', () => {
    state.lang = 'my';
    localStorage.setItem('gtts_lang', 'my');
    applyLanguage();
  });
  els.langEn.addEventListener('click', () => {
    state.lang = 'en';
    localStorage.setItem('gtts_lang', 'en');
    applyLanguage();
  });

  // API Card collapse/expand
  const toggleApiCard = () => {
    const collapsed = els.apiCardBody.classList.toggle('hidden');
    els.apiCard.classList.toggle('collapsed', collapsed);
    els.toggleApiCardBtn.classList.toggle('rotated', collapsed);
  };
  els.toggleApiCardBtn.addEventListener('click', toggleApiCard);
  els.apiStatusPill.addEventListener('click', () => {
    els.apiCardBody.classList.remove('hidden');
    els.apiCard.classList.remove('collapsed');
    els.toggleApiCardBtn.classList.remove('rotated');
    els.apiKeyInput.focus();
  });

  // Track when user clicks "Get API Key from Google AI Studio"
  els.getApiKeyBtn.addEventListener('click', () => {
    state.wentToStudio = true;
  });

  // Highlight Paste button smoothly when user returns from Google AI Studio
  window.addEventListener('focus', () => {
    if (state.wentToStudio && !state.apiKey.trim()) {
      els.pasteKeyBtn.classList.add('btn-pulse');
      els.apiHintMsg.textContent = t('returningHint');
      els.apiHintMsg.classList.remove('hidden');
      state.wentToStudio = false;
    }
  });

  // API Key input & Paste
  els.apiKeyInput.addEventListener('input', () => {
    state.apiKey = els.apiKeyInput.value.trim();
    localStorage.setItem('gtts_api_key', state.apiKey);
    updateApiStatusUI();
  });

  els.toggleKeyVisBtn.addEventListener('click', () => {
    els.apiKeyInput.type = els.apiKeyInput.type === 'password' ? 'text' : 'password';
  });

  els.pasteKeyBtn.addEventListener('click', async () => {
    try {
      const clip = (await navigator.clipboard.readText()).trim();
      if (clip) {
        els.apiKeyInput.value = clip;
        state.apiKey = clip;
        localStorage.setItem('gtts_api_key', clip);
        updateApiStatusUI();
        showToast(t('toastKeySaved'));
      }
    } catch (_) {
      showToast(t('toastPasteFail'));
      els.apiKeyInput.focus();
    }
  });

  els.clearKeyBtn.addEventListener('click', () => {
    els.apiKeyInput.value = '';
    state.apiKey = '';
    localStorage.removeItem('gtts_api_key');
    updateApiStatusUI();
    showToast(t('toastKeyCleared'));
  });

  // Text input & file upload
  els.textInput.addEventListener('input', updateTextStats);
  els.chunkSizeSelect.addEventListener('change', updateTextStats);

  els.txtFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    els.textInput.value = content;
    updateTextStats();
    e.target.value = '';
  });

  els.sampleTextBtn.addEventListener('click', () => {
    els.textInput.value = SAMPLE_TEXTS[state.lang] || SAMPLE_TEXTS.my;
    updateTextStats();
  });

  els.clearTextBtn.addEventListener('click', () => {
    els.textInput.value = '';
    state.pendingJob = null;
    els.resumeBtn.classList.add('hidden');
    updateTextStats();
  });

  // Voice gender filter
  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.genderFilter = btn.dataset.gender;
      renderVoices();
    });
  });

  // Style custom input toggle
  els.stylePresetSelect.addEventListener('change', () => {
    els.customStyleWrap.classList.toggle('hidden', els.stylePresetSelect.value !== 'custom');
  });

  // Actions
  els.generateBtn.addEventListener('click', () => runGeneration(false));
  els.resumeBtn.addEventListener('click', () => runGeneration(true));
  els.cancelBtn.addEventListener('click', () => {
    if (state.abortController) state.abortController.abort();
  });
  els.previewVoiceBtn.addEventListener('click', previewSelectedVoice);

  // Audio player controls
  els.playPauseBtn.addEventListener('click', () => {
    if (els.audioEl.paused) {
      els.audioEl.play().catch(() => {});
    } else {
      els.audioEl.pause();
    }
  });

  els.audioEl.addEventListener('play', () => {
    els.playIcon.classList.add('hidden');
    els.pauseIcon.classList.remove('hidden');
  });
  els.audioEl.addEventListener('pause', () => {
    els.playIcon.classList.remove('hidden');
    els.pauseIcon.classList.add('hidden');
  });
  els.audioEl.addEventListener('ended', () => {
    els.playIcon.classList.remove('hidden');
    els.pauseIcon.classList.add('hidden');
    drawWaveform(1);
  });

  els.audioEl.addEventListener('timeupdate', () => {
    const dur = els.audioEl.duration || 0;
    const cur = els.audioEl.currentTime || 0;
    els.currentTime.textContent = formatTime(cur);
    if (dur > 0) {
      const ratio = cur / dur;
      els.seekSlider.value = Math.round(ratio * 1000);
      drawWaveform(ratio);
    }
  });

  els.seekSlider.addEventListener('input', () => {
    const dur = els.audioEl.duration || 0;
    if (dur > 0) {
      const ratio = parseInt(els.seekSlider.value, 10) / 1000;
      els.audioEl.currentTime = ratio * dur;
      drawWaveform(ratio);
    }
  });

  els.waveformCanvas.addEventListener('click', (e) => {
    const dur = els.audioEl.duration || 0;
    if (!dur) return;
    const rect = els.waveformCanvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    els.audioEl.currentTime = ratio * dur;
    drawWaveform(ratio);
  });

  els.speedSelect.addEventListener('change', () => {
    els.audioEl.playbackRate = parseFloat(els.speedSelect.value) || 1;
  });

  els.downloadWavBtn.addEventListener('click', () => {
    if (!state.currentWavUrl) return;
    const a = document.createElement('a');
    a.href = state.currentWavUrl;
    a.download = state.currentFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  window.addEventListener('resize', () => {
    const dur = els.audioEl.duration || 0;
    const cur = els.audioEl.currentTime || 0;
    drawWaveform(dur > 0 ? cur / dur : 0);
  });
}

init();
