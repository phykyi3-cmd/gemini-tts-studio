/**
 * Gemini TTS Studio — Main UI Integrator
 * Connects UI with window.AudioEngine, window.HistoryDB, and window.AIFeatures.
 * Supports: Single Voice & Multi-Speaker Dialogue (2-4 speakers), MP3 + SRT export,
 * Per-Chunk Editor & Re-generate, Studio Mic Polish, AI Script Tools, and IndexedDB Offline History.
 */

// ===== Voice Catalog (18 Gemini Prebuilt Voices) =====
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

const DEFAULT_DIALOGUE_VOICES = ['Puck', 'Kore', 'Charon', 'Aoede', 'Fenrir', 'Zephyr', 'Orus', 'Sulafat'];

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
    modeSingle: 'Single Voice (တစ်ဦးတည်း)',
    modeDialogue: 'Multi-Speaker Dialogue (စကားပြော ၂-၄ ဦး)',
    scriptTitle: 'အသံပြောင်းလိုသော စာသားထည့်ပါ',
    scriptDesc: 'စာလုံးရေ ဘယ်လောက်များများ အလိုအလျောက် အပိုင်းခွဲပြီး တစ်ဖိုင်တည်း ပြန်ပေါင်းပေးပါမယ်။',
    uploadTxt: '.txt ဖိုင်တင်ရန်',
    sampleBtn: 'နမူနာစာသား',
    dialogueBadge: 'စကားပြောသူများ အသံသတ်မှတ်ခြင်း',
    dialogueFormatHint: 'စာကြောင်းတိုင်းကို "Speaker: စာသား" ပုံစံဖြင့် ရေးပါ (ဥပမာ Host: မင်္ဂလာပါ)',
    dialogueSampleBtn: 'Dialogue နမူနာထည့်ရန်',
    dialogueEmpty: 'စာသားထဲတွင် "Host: ..." သို့မဟုတ် "မောင်မောင်: ..." ပုံစံဖြင့် စကားပြောသူအမည် ထည့်ရေးပါ။',
    aiToolsLabel: 'AI Tools',
    aiClean: 'Clean Script (စာသားရှင်းရန်)',
    aiTransMy: '→ မြန်မာဘာသာပြန်',
    aiTransEn: '→ English Translate',
    aiDialogue: '→ Podcast Dialogue',
    aiUndo: '↩ Undo',
    aiWorking: 'AI ပြုပြင်နေပါသည်...',
    charsLabel: 'စာလုံးရေ',
    wordsLabel: 'စကားလုံး',
    chunksLabel: 'အပိုင်း (Chunks)',
    estLabel: 'ခန့်မှန်းကြာချိန်',
    cancelBtn: 'ရပ်တန့်ရန်',
    resumeBtn: 'ကျန်အပိုင်း ဆက်ထုတ်ရန်',
    generateBtn: 'အသံဖိုင် ထုတ်မည်',
    generatingBtn: 'အသံထုတ်နေပါသည်...',
    readyBadge: 'အသင့်ဖြစ်ပါပြီ',
    downloadWavBtn: 'WAV (.wav)',
    downloadMp3Btn: 'MP3 (.mp3)',
    downloadSrtBtn: 'Subtitle (.srt)',
    encodingMp3: 'MP3 ပြောင်းနေ...',
    chunksCardTitle: 'အပိုင်းအလိုက် ပြင်ဆင်ပြီး ပြန်ထုတ်ရန်',
    chunksCardDesc: 'မကြိုက်သော အပိုင်းတစ်ခုတည်းကိုသာ စာသားပြင်ပြီး ပြန်ထုတ်နိုင်ပါတယ် (ကျန်အပိုင်းများ ပြန်မလုပ်ရပါ)။',
    chunkPlay: 'နားထောင်',
    chunkRegen: 'ပြန်ထုတ်',
    chunkRegening: 'ထုတ်နေ...',
    historyTitle: 'ထုတ်ထားပြီးသော အသံဖိုင်များ',
    clearHistoryBtn: 'အားလုံးဖျက်ရန်',
    voiceTitle: 'အသံရွေးချယ်ရန်',
    voiceDesc: 'ကြိုက်နှစ်သက်ရာ အသံအမျိုးအစားကို ရွေးပါ',
    previewBtn: 'အသံစမ်းရန်',
    filterAll: 'အားလုံး (18)',
    filterMale: 'အမျိုးသား',
    filterFemale: 'အမျိုးသမီး',
    settingsTitle: 'အသံဟန် နှင့် စနစ်ချိန်ညှိချက်',
    polishLabel: 'Studio Mic Polish (EQ + Compressor + Loudness)',
    polishDesc: 'အသံကို ပိုမိုကြည်လင်နွေးထွေးပြီး Studio Mic အရည်အသွေးဖြစ်အောင် ညှိပေးမည်',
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
    toastAiDone: 'AI ဖြင့် စာသားပြုပြင်ပြီးပါပြီ! (Undo ဖြင့် ပြန်ယူနိုင်သည်)',
    toastUndoDone: 'မူလစာသားသို့ ပြန်ပြောင်းပြီးပါပြီ',
    toastMp3Ready: 'MP3 ဖိုင် Download ဆွဲပြီးပါပြီ!',
    toastSrtReady: 'Subtitle (.srt) Download ဆွဲပြီးပါပြီ!',
    toastChunkUpdated: 'အပိုင်း ပြန်ထုတ်ပြီး မူလအသံဖိုင်ထဲ ပြန်ပေါင်းပြီးပါပြီ!',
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
    modeSingle: 'Single Voice',
    modeDialogue: 'Multi-Speaker Dialogue (2–4)',
    scriptTitle: 'Enter Text to Convert to Speech',
    scriptDesc: 'Paste any length of text — it automatically splits into smart chunks and merges into one seamless audio file.',
    uploadTxt: 'Upload .txt',
    sampleBtn: 'Sample Text',
    dialogueBadge: 'Detected Speakers & Voices',
    dialogueFormatHint: 'Format lines as "Speaker: dialogue text" (e.g. Host: Welcome to the show!)',
    dialogueSampleBtn: 'Load Dialogue Sample',
    dialogueEmpty: 'Write lines starting with "Host: ..." or "Guest: ..." to assign voices.',
    aiToolsLabel: 'AI Tools',
    aiClean: 'Clean Script',
    aiTransMy: '→ Burmese',
    aiTransEn: '→ English',
    aiDialogue: '→ Podcast Dialogue',
    aiUndo: '↩ Undo',
    aiWorking: 'AI transforming...',
    charsLabel: 'Characters',
    wordsLabel: 'Words',
    chunksLabel: 'Chunks',
    estLabel: 'Est. Length',
    cancelBtn: 'Stop',
    resumeBtn: 'Resume Remaining',
    generateBtn: 'Generate Speech',
    generatingBtn: 'Generating...',
    readyBadge: 'Ready',
    downloadWavBtn: 'WAV (.wav)',
    downloadMp3Btn: 'MP3 (.mp3)',
    downloadSrtBtn: 'Subtitle (.srt)',
    encodingMp3: 'Encoding MP3...',
    chunksCardTitle: 'Per-Chunk Editor & Re-generate',
    chunksCardDesc: 'Edit and re-synthesize a single chunk without re-running the entire script.',
    chunkPlay: 'Play',
    chunkRegen: 'Re-generate',
    chunkRegening: 'Working...',
    historyTitle: 'Saved Audio History (Offline)',
    clearHistoryBtn: 'Clear All',
    voiceTitle: 'Choose Voice',
    voiceDesc: 'Select your preferred speaker voice',
    previewBtn: 'Test Voice',
    filterAll: 'All (18)',
    filterMale: 'Male',
    filterFemale: 'Female',
    settingsTitle: 'Style & Engine Settings',
    polishLabel: 'Studio Mic Polish (EQ + Compressor + Loudness)',
    polishDesc: 'Enhances clarity, warmth, and broadcast loudness on every chunk',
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
    toastAiDone: 'Script updated with AI! Click Undo to revert.',
    toastUndoDone: 'Previous script restored',
    toastMp3Ready: 'MP3 download started!',
    toastSrtReady: 'Subtitle (.srt) downloaded!',
    toastChunkUpdated: 'Chunk re-generated and master audio re-stitched!',
    errNoKey: 'Please enter your Google AI Studio API Key above first.',
    errNoText: 'Please enter some text to convert to speech.',
    returningHint: 'Welcome back! Click the highlighted Paste button to insert your copied API Key.',
  },
};

const SAMPLE_TEXTS = {
  my: `မင်္ဂလာပါ! Gemini TTS Studio မှ ကြိုဆိုပါတယ်။

ဒီ Application မှာ စာလုံးရေ ဘယ်လောက်ပဲ ထည့်ထည့် အလိုအလျောက် အပိုင်းလေးတွေ ခွဲပြီး ကြည်လင်ပြတ်သားတဲ့ အသံဖိုင် တစ်ဖိုင်တည်းအဖြစ် ပြန်ပေါင်းထုတ်ပေးနိုင်ပါတယ်။ ကြိုက်နှစ်သက်ရာ အသံအမျိုးအစားကို ရွေးချယ်ပြီး ချက်ချင်း Download ဆွဲလို့ရပါပြီ။`,
  en: `Welcome to Gemini TTS Studio!

You can paste a single sentence or an entire ten-thousand-word script. The app automatically splits your text at natural sentence boundaries, synthesizes every part with Gemini 3.8 TTS, and stitches everything into one seamless downloadable WAV or MP3 file.`,
};

const SAMPLE_DIALOGUES = {
  my: `Host: မင်္ဂလာပါ! ဒီနေ့ Podcast အစီအစဉ်ကနေ ကြိုဆိုပါတယ်။
Guest: မင်္ဂလာပါဗျာ၊ ဒီနေ့ ဘယ်အကြောင်းအရာကို ဆွေးနွေးကြမှာလဲ။
Host: AI အသံနည်းပညာတွေ ဘယ်လောက်တောင် တိုးတက်လာပြီလဲဆိုတာ ပြောပြပေးချင်ပါတယ်။
Guest: တကယ်ကို အံ့ဩစရာပါပဲ! အခုဆိုရင် စကားပြောခန်းတွေကိုပါ သဘာဝကျကျ အသံထုတ်နိုင်နေပြီနော်။`,
  en: `Host: Welcome back to Tech Pulse! Today we have a very special topic.
Guest: Thanks for having me! I hear we are testing live multi-speaker AI voices.
Host: That's right. Each speaker gets their own distinct studio-polished voice automatically.
Guest: And it even exports MP3 and synced SRT subtitles in one click. That's awesome!`,
};

// ===== App State =====
const state = {
  lang: localStorage.getItem('gtts_lang') || 'my',
  apiKey: localStorage.getItem('gtts_api_key') || '',
  selectedVoice: localStorage.getItem('gtts_voice') || 'Puck',
  genderFilter: 'all',
  mode: localStorage.getItem('gtts_mode') || 'single', // 'single' | 'dialogue'
  studioPolish: localStorage.getItem('gtts_studio_polish') !== 'false',
  speakerVoiceMap: {},
  detectedSpeakers: [],
  undoText: null,
  isAiTransforming: false,
  isGenerating: false,
  abortController: null,
  wentToStudio: false,

  // Active player output
  currentWavBlob: null,
  currentWavUrl: null,
  currentSrtText: '',
  currentFilenameBase: 'gemini-tts',
  currentWaveformPeaks: [],
  currentSampleRate: 24000,
  currentNumChannels: 1,
  currentPauseMs: 180,
  currentHistoryId: null,

  // Active generated chunks for Per-Chunk Editor & MP3 encoding
  activeChunks: [], // [{ index, text, turns, pcm, durationSec, model, mode, voice, voiceMap, style }]
  chunkPreviewAudio: null,

  // Restored + live IndexedDB history
  history: [],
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

  modeSingleBtn: $('modeSingleBtn'),
  modeDialogueBtn: $('modeDialogueBtn'),
  dialoguePanel: $('dialoguePanel'),
  dialogueSampleBtn: $('dialogueSampleBtn'),
  speakerMappingList: $('speakerMappingList'),

  aiUndoBtn: $('aiUndoBtn'),
  aiToolStatus: $('aiToolStatus'),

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
  downloadMp3Btn: $('downloadMp3Btn'),
  downloadMp3Text: $('downloadMp3Text'),
  downloadSrtBtn: $('downloadSrtBtn'),
  waveformCanvas: $('waveformCanvas'),
  playPauseBtn: $('playPauseBtn'),
  playIcon: $('playIcon'),
  pauseIcon: $('pauseIcon'),
  currentTime: $('currentTime'),
  totalTime: $('totalTime'),
  seekSlider: $('seekSlider'),
  speedSelect: $('speedSelect'),
  audioEl: $('audioEl'),

  chunksCard: $('chunksCard'),
  chunksCardCount: $('chunksCardCount'),
  toggleChunksBtn: $('toggleChunksBtn'),
  chunksList: $('chunksList'),

  historyCard: $('historyCard'),
  historyCount: $('historyCount'),
  clearHistoryBtn: $('clearHistoryBtn'),
  historyList: $('historyList'),

  voiceGrid: $('voiceGrid'),
  previewVoiceBtn: $('previewVoiceBtn'),
  studioPolishToggle: $('studioPolishToggle'),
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
  toastTimer = setTimeout(() => els.toast.classList.add('hidden'), 3200);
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

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function triggerDownloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function requireApiKey() {
  const apiKey = state.apiKey.trim();
  if (!apiKey) {
    showError(t('errNoKey'));
    els.apiCard.classList.remove('collapsed');
    els.apiCardBody.classList.remove('hidden');
    els.apiKeyInput.focus();
    return null;
  }
  return apiKey;
}

function getSelectedStylePrompt() {
  const preset = els.stylePresetSelect.value;
  if (preset === 'custom') {
    return els.customStyleInput.value.trim() || STYLE_PROMPTS.natural;
  }
  return STYLE_PROMPTS[preset] || STYLE_PROMPTS.natural;
}

// ===== Mode & Speaker-to-Voice Mapping =====
function setMode(mode) {
  state.mode = mode === 'dialogue' ? 'dialogue' : 'single';
  localStorage.setItem('gtts_mode', state.mode);

  const isDialogue = state.mode === 'dialogue';
  els.modeSingleBtn.classList.toggle('active', !isDialogue);
  els.modeSingleBtn.setAttribute('aria-selected', String(!isDialogue));
  els.modeDialogueBtn.classList.toggle('active', isDialogue);
  els.modeDialogueBtn.setAttribute('aria-selected', String(isDialogue));
  els.dialoguePanel.classList.toggle('hidden', !isDialogue);

  updateTextPlaceholder();
  if (isDialogue) {
    refreshSpeakerMapping();
  }
  updateTextStats();
}

function updateTextPlaceholder() {
  if (state.mode === 'dialogue') {
    els.textInput.placeholder =
      state.lang === 'my'
        ? 'Host: မင်္ဂလာပါ! ဒီနေ့ ဘာအကြောင်းပြောကြမလဲ?\nGuest: AI အသံနည်းပညာအကြောင်း ဆွေးနွေးကြမယ်ဗျာ...'
        : 'Host: Welcome to the show!\nGuest: Glad to be here! Let us talk about AI voices...';
  } else {
    els.textInput.placeholder =
      state.lang === 'my'
        ? 'ဒီနေရာမှာ မြန်မာစာ သို့မဟုတ် အင်္ဂလိပ်စာ စာလုံးရေ အကန့်အသတ်မရှိ ရေးထည့် သို့မဟုတ် Copy Paste ချလိုက်ပါ...'
        : 'Type or paste unlimited text here (Burmese, English, or any language)...';
  }
}

function refreshSpeakerMapping() {
  if (!window.AIFeatures) return;
  const text = els.textInput.value;
  const parsed = window.AIFeatures.parseDialogueTurns(text);
  state.detectedSpeakers = parsed.speakers || [];

  // Assign default distinct voices to newly detected speakers
  state.detectedSpeakers.forEach((spk, idx) => {
    if (!state.speakerVoiceMap[spk]) {
      state.speakerVoiceMap[spk] = DEFAULT_DIALOGUE_VOICES[idx % DEFAULT_DIALOGUE_VOICES.length];
    }
  });

  renderSpeakerMapping();
}

function renderSpeakerMapping() {
  els.speakerMappingList.innerHTML = '';
  if (!state.detectedSpeakers.length) {
    const empty = document.createElement('div');
    empty.className = 'speaker-empty';
    empty.textContent = t('dialogueEmpty');
    els.speakerMappingList.appendChild(empty);
    return;
  }

  for (const spk of state.detectedSpeakers) {
    const row = document.createElement('div');
    row.className = 'speaker-row';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'speaker-name';
    nameSpan.title = spk;
    nameSpan.textContent = spk;

    const select = document.createElement('select');
    select.className = 'speaker-voice-select';
    select.setAttribute('aria-label', `Voice for ${spk}`);

    for (const v of VOICES) {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = `${v.id} (${v.gender === 'male' ? (state.lang === 'my' ? 'ကျား' : 'M') : (state.lang === 'my' ? 'မ' : 'F')})`;
      if (state.speakerVoiceMap[spk] === v.id) opt.selected = true;
      select.appendChild(opt);
    }

    select.addEventListener('change', () => {
      state.speakerVoiceMap[spk] = select.value;
    });

    row.appendChild(nameSpan);
    row.appendChild(select);
    els.speakerMappingList.appendChild(row);
  }
}

// ===== AI Script Cleaner & Translator Toolbar =====
async function runAiScriptTool(mode) {
  showError('');
  const apiKey = requireApiKey();
  if (!apiKey) return;

  const text = els.textInput.value.trim();
  if (!text) {
    showError(t('errNoText'));
    els.textInput.focus();
    return;
  }
  if (!window.AIFeatures || typeof window.AIFeatures.transformScript !== 'function') {
    showError('AI Features module not loaded.');
    return;
  }

  state.isAiTransforming = true;
  const toolBtns = document.querySelectorAll('.ai-tool-btn[data-ai-mode]');
  toolBtns.forEach((b) => { b.disabled = true; });
  els.aiToolStatus.textContent = t('aiWorking');
  els.aiToolStatus.classList.remove('hidden');

  try {
    const prevText = els.textInput.value;
    const transformed = await window.AIFeatures.transformScript({
      apiKey,
      text,
      mode,
    });

    if (transformed && transformed.trim()) {
      state.undoText = prevText;
      els.textInput.value = transformed.trim();
      els.aiUndoBtn.classList.remove('hidden');

      if (mode === 'dialogue' && state.mode !== 'dialogue') {
        setMode('dialogue');
      } else {
        if (state.mode === 'dialogue') refreshSpeakerMapping();
        updateTextStats();
      }
      showToast(t('toastAiDone'));
    }
  } catch (err) {
    showError(err.message || String(err));
  } finally {
    state.isAiTransforming = false;
    toolBtns.forEach((b) => { b.disabled = false; });
    els.aiToolStatus.classList.add('hidden');
  }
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

  updateTextPlaceholder();
  updateApiStatusUI();
  renderVoices();
  if (state.mode === 'dialogue') renderSpeakerMapping();
  if (state.activeChunks.length) renderChunksList();
  if (state.history.length) renderHistory();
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

  let chunkTotal = 0;
  if (text.trim() && window.AIFeatures) {
    if (state.mode === 'dialogue') {
      const parsed = window.AIFeatures.parseDialogueTurns(text);
      const batches = window.AIFeatures.groupDialogueIntoBatches(parsed.turns, maxChunk);
      chunkTotal = batches.length;
    } else {
      chunkTotal = window.AIFeatures.splitTextIntoChunks(text, maxChunk).length;
    }
  }

  const estSec = Math.round(chars / 13);

  els.charCount.textContent = chars.toLocaleString();
  els.wordCount.textContent = words.toLocaleString();
  els.chunkCount.textContent = chunkTotal.toLocaleString();
  els.estDuration.textContent = formatTime(estSec);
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
  if (!peaks || !peaks.length) return;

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
    if (ctx.roundRect) {
      ctx.roundRect(x, y, barW, barH, 2);
    } else {
      ctx.rect(x, y, barW, barH);
    }
    ctx.fill();
  }
}

// ===== Player & IndexedDB History =====
async function loadAudioOutput({
  blob,
  durationSec,
  sampleRate,
  numChannels = 1,
  peaks,
  voice,
  mode = 'single',
  title,
  srtText = '',
  snippet = '',
  pauseMs = 180,
  persistToHistory = true,
  existingHistoryId = null,
}) {
  const url = URL.createObjectURL(blob);
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const safeVoice = String(voice || 'studio').toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
  const filenameBase = `gemini-tts-${safeVoice}-${ts}`;

  state.currentWavBlob = blob;
  state.currentWavUrl = url;
  state.currentSrtText = srtText || '';
  state.currentFilenameBase = filenameBase;
  state.currentWaveformPeaks = peaks || [];
  state.currentSampleRate = sampleRate || 24000;
  state.currentNumChannels = numChannels || 1;
  state.currentPauseMs = pauseMs;

  els.audioEl.src = url;
  els.audioEl.playbackRate = parseFloat(els.speedSelect.value) || 1;
  els.audioTitle.textContent = title || `${voice} · Speech Audio`;
  const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);
  els.audioSpecs.textContent = `WAV · ${(state.currentSampleRate / 1000).toFixed(0)} kHz · ${formatTime(durationSec)} · ${sizeMB} MB`;
  els.totalTime.textContent = formatTime(durationSec);
  els.currentTime.textContent = '0:00';
  els.seekSlider.value = 0;

  els.downloadSrtBtn.disabled = !state.currentSrtText;
  els.playerCard.classList.remove('hidden');
  els.playIcon.classList.remove('hidden');
  els.pauseIcon.classList.add('hidden');

  requestAnimationFrame(() => drawWaveform(0));

  if (persistToHistory) {
    const id = existingHistoryId || `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.currentHistoryId = id;

    const record = {
      id,
      createdAt: Date.now(),
      title: title || `${voice} (${formatTime(durationSec)})`,
      voice,
      mode,
      durationSec,
      sizeMB,
      sampleRate: state.currentSampleRate,
      peaks: state.currentWaveformPeaks,
      wavBlob: blob,
      srtText: state.currentSrtText,
      snippet,
    };

    try {
      if (window.HistoryDB && typeof window.HistoryDB.saveItem === 'function') {
        await window.HistoryDB.saveItem(record);
      }
    } catch (e) {
      console.warn('HistoryDB saveItem failed:', e);
    }

    // Update in-memory list
    const existingIdx = state.history.findIndex((h) => h.id === id);
    const uiEntry = { ...record, url, filenameBase };
    if (existingIdx >= 0) {
      if (state.history[existingIdx].url && state.history[existingIdx].url !== url) {
        URL.revokeObjectURL(state.history[existingIdx].url);
      }
      state.history[existingIdx] = uiEntry;
    } else {
      state.history.unshift(uiEntry);
    }
    if (state.history.length > 20) {
      const removed = state.history.pop();
      if (removed && removed.url) URL.revokeObjectURL(removed.url);
    }
    renderHistory();
  }
}

async function loadHistoryFromDB() {
  if (!window.HistoryDB || typeof window.HistoryDB.listItems !== 'function') return;
  try {
    const items = await window.HistoryDB.listItems(20);
    state.history = (items || []).map((item) => {
      const safeVoice = String(item.voice || 'studio').toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
      return {
        ...item,
        url: item.wavBlob ? URL.createObjectURL(item.wavBlob) : '',
        filenameBase: `gemini-tts-${safeVoice}-${item.id}`,
      };
    });
    renderHistory();
  } catch (e) {
    console.warn('HistoryDB listItems failed:', e);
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

    const modeBadge = item.mode === 'dialogue' ? 'Dialogue · ' : '';
    const hasSrt = Boolean(item.srtText && item.srtText.trim());

    row.innerHTML = `
      <div class="history-item-info">
        <div class="history-item-title">${escapeHtml(item.title)}</div>
        <div class="history-item-meta">${escapeHtml(modeBadge)}${escapeHtml(item.voice)} · ${formatTime(item.durationSec)} · ${item.sizeMB} MB</div>
      </div>
      <div class="history-item-actions">
        <button class="btn btn-secondary btn-sm" data-action="play" type="button">Play</button>
        <button class="btn btn-ghost btn-sm" data-action="wav" type="button">WAV ↓</button>
        <button class="btn btn-ghost btn-sm" data-action="srt" type="button" ${hasSrt ? '' : 'disabled'}>SRT ↓</button>
        <button class="btn-icon-danger" data-action="delete" type="button" title="Delete" aria-label="Delete">×</button>
      </div>
    `;

    row.querySelector('[data-action="play"]').addEventListener('click', () => {
      if (!item.url && item.wavBlob) {
        item.url = URL.createObjectURL(item.wavBlob);
      }
      state.currentWavBlob = item.wavBlob || null;
      state.currentWavUrl = item.url;
      state.currentSrtText = item.srtText || '';
      state.currentFilenameBase = item.filenameBase || 'gemini-tts';
      state.currentWaveformPeaks = item.peaks || [];
      state.currentSampleRate = item.sampleRate || 24000;
      state.currentHistoryId = item.id;
      state.activeChunks = [];
      els.chunksCard.classList.add('hidden');

      els.audioEl.src = item.url;
      els.audioTitle.textContent = item.title;
      els.audioSpecs.textContent = `WAV · ${(state.currentSampleRate / 1000).toFixed(0)} kHz · ${formatTime(item.durationSec)} · ${item.sizeMB} MB`;
      els.totalTime.textContent = formatTime(item.durationSec);
      els.downloadSrtBtn.disabled = !state.currentSrtText;
      els.playerCard.classList.remove('hidden');
      requestAnimationFrame(() => drawWaveform(0));
      els.audioEl.play().catch(() => {});
    });

    row.querySelector('[data-action="wav"]').addEventListener('click', () => {
      if (item.wavBlob) {
        triggerDownloadBlob(item.wavBlob, `${item.filenameBase || 'gemini-tts'}.wav`);
      }
    });

    row.querySelector('[data-action="srt"]').addEventListener('click', () => {
      if (item.srtText) {
        const srtBlob = new Blob([item.srtText], { type: 'text/plain;charset=utf-8' });
        triggerDownloadBlob(srtBlob, `${item.filenameBase || 'gemini-tts'}.srt`);
        showToast(t('toastSrtReady'));
      }
    });

    row.querySelector('[data-action="delete"]').addEventListener('click', async () => {
      try {
        if (window.HistoryDB && typeof window.HistoryDB.deleteItem === 'function') {
          await window.HistoryDB.deleteItem(item.id);
        }
      } catch (e) {
        console.warn('HistoryDB deleteItem failed:', e);
      }
      if (item.url) URL.revokeObjectURL(item.url);
      state.history = state.history.filter((h) => h.id !== item.id);
      renderHistory();
    });

    els.historyList.appendChild(row);
  }
}

// ===== Per-Chunk Editor & Re-generate =====
function renderChunksList() {
  if (!state.activeChunks.length) {
    els.chunksCard.classList.add('hidden');
    return;
  }

  els.chunksCard.classList.remove('hidden');
  els.chunksCardCount.textContent = String(state.activeChunks.length);
  els.chunksList.innerHTML = '';

  state.activeChunks.forEach((chunk, idx) => {
    const row = document.createElement('div');
    row.className = 'chunk-row';

    row.innerHTML = `
      <div class="chunk-row-top">
        <div class="chunk-meta">
          <span class="chunk-badge">#${idx + 1}</span>
          <span class="chunk-dur">${formatTime(chunk.durationSec)}</span>
        </div>
        <div class="chunk-actions">
          <button class="btn btn-secondary btn-sm" data-action="play-chunk" type="button">▶ ${escapeHtml(t('chunkPlay'))}</button>
          <button class="btn btn-primary btn-sm" data-action="regen-chunk" type="button">↻ ${escapeHtml(t('chunkRegen'))}</button>
        </div>
      </div>
      <textarea class="chunk-textarea" spellcheck="false"></textarea>
    `;

    const ta = row.querySelector('.chunk-textarea');
    ta.value = chunk.text;

    const playBtn = row.querySelector('[data-action="play-chunk"]');
    const regenBtn = row.querySelector('[data-action="regen-chunk"]');

    playBtn.addEventListener('click', () => {
      if (!chunk.pcm) return;
      if (state.chunkPreviewAudio) {
        state.chunkPreviewAudio.pause();
        state.chunkPreviewAudio = null;
      }
      const singleWav = window.AudioEngine.buildWavBlobFromPcmChunks(
        [chunk.pcm],
        state.currentSampleRate,
        state.currentNumChannels,
        0
      );
      const url = URL.createObjectURL(singleWav.blob);
      const audio = new Audio(url);
      state.chunkPreviewAudio = audio;
      audio.onended = () => URL.revokeObjectURL(url);
      audio.play().catch(() => {});
    });

    regenBtn.addEventListener('click', async () => {
      await regenerateSingleChunk(idx, ta.value, regenBtn);
    });

    els.chunksList.appendChild(row);
  });
}

async function regenerateSingleChunk(idx, newText, btnEl) {
  showError('');
  const apiKey = requireApiKey();
  if (!apiKey) return;

  const trimmed = (newText || '').trim();
  if (!trimmed) {
    showError(t('errNoText'));
    return;
  }

  const chunk = state.activeChunks[idx];
  if (!chunk) return;

  btnEl.disabled = true;
  const origLabel = btnEl.textContent;
  btnEl.textContent = t('chunkRegening');

  try {
    let turns;
    if (chunk.mode === 'dialogue') {
      const parsed = window.AIFeatures.parseDialogueTurns(trimmed);
      turns = parsed.turns.length ? parsed.turns : [{ speaker: 'Speaker 1', text: trimmed }];
    } else {
      turns = [{ speaker: 'Narrator', text: trimmed }];
    }

    const { bytes, mimeType } = await window.AIFeatures.callGeminiTtsBatch({
      apiKey,
      turns,
      voiceMap: chunk.mode === 'dialogue' ? { ...state.speakerVoiceMap } : { Narrator: chunk.voice },
      defaultVoice: chunk.voice,
      defaultStyle: chunk.style,
      model: chunk.model || 'gemini-3.8-flash-tts',
      lang: state.lang,
    });

    const extracted = await window.AudioEngine.extractPcmFromBytes(bytes, mimeType);
    let finalPcm = extracted.pcm;
    if (state.studioPolish && typeof window.AudioEngine.polishPcm === 'function') {
      finalPcm = await window.AudioEngine.polishPcm(finalPcm, extracted.sampleRate);
    }

    chunk.text = trimmed;
    chunk.turns = turns;
    chunk.pcm = finalPcm;
    chunk.durationSec = finalPcm.length / (extracted.sampleRate * extracted.numChannels);

    // Immediately re-stitch master WAV + waveform + SRT
    const pcmChunks = state.activeChunks.map((c) => c.pcm);
    const stitched = window.AudioEngine.buildWavBlobFromPcmChunks(
      pcmChunks,
      state.currentSampleRate,
      state.currentNumChannels,
      state.currentPauseMs
    );
    const srtText = window.AudioEngine.buildSrt(
      state.activeChunks.map((c) => ({ text: c.text, durationSec: c.durationSec })),
      state.currentPauseMs
    );

    await loadAudioOutput({
      ...stitched,
      voice: chunk.mode === 'dialogue' ? 'Multi-Speaker' : chunk.voice,
      mode: chunk.mode,
      title: els.audioTitle.textContent,
      srtText,
      pauseMs: state.currentPauseMs,
      persistToHistory: true,
      existingHistoryId: state.currentHistoryId,
    });

    renderChunksList();
    showToast(t('toastChunkUpdated'));
  } catch (err) {
    showError(err.message || String(err));
  } finally {
    btnEl.disabled = false;
    btnEl.textContent = origLabel;
  }
}

// ===== Main Unlimited Speech Generation Flow =====
async function runGeneration(resumeFromPending = false) {
  showError('');
  const apiKey = requireApiKey();
  if (!apiKey) return;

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
    const style = getSelectedStylePrompt();
    const isDialogue = state.mode === 'dialogue';
    let batches = [];

    if (isDialogue) {
      const parsed = window.AIFeatures.parseDialogueTurns(text);
      refreshSpeakerMapping();
      const grouped = window.AIFeatures.groupDialogueIntoBatches(parsed.turns, maxChunk);
      batches = grouped.map((b) => ({
        text: b.text,
        turns: b.turns,
        speakers: b.speakers,
      }));
    } else {
      const chunks = window.AIFeatures.splitTextIntoChunks(text, maxChunk);
      batches = chunks.map((c) => ({
        text: c,
        turns: [{ speaker: 'Narrator', text: c }],
        speakers: ['Narrator'],
      }));
    }

    if (!batches.length) {
      showError(t('errNoText'));
      return;
    }

    job = {
      mode: state.mode,
      batches,
      completedChunks: [],
      sampleRate: 24000,
      numChannels: 1,
      nextIndex: 0,
      voice: isDialogue
        ? (state.detectedSpeakers.slice(0, 3).join(', ') || 'Multi-Speaker')
        : state.selectedVoice,
      voiceMap: isDialogue ? { ...state.speakerVoiceMap } : { Narrator: state.selectedVoice },
      defaultVoice: state.selectedVoice,
      style,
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
    const total = job.batches.length;
    for (let i = job.nextIndex; i < total; i++) {
      const batch = job.batches[i];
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

      const polishTag = state.studioPolish ? ' · Studio Polish' : '';
      els.progressDetail.textContent = `${job.voice} · ${model} · ${batch.text.length} chars${polishTag}`;

      const { bytes, mimeType } = await window.AIFeatures.callGeminiTtsBatch({
        apiKey,
        turns: batch.turns,
        voiceMap: job.voiceMap,
        defaultVoice: job.defaultVoice,
        defaultStyle: job.style,
        model,
        signal,
        lang: state.lang,
      });

      const extracted = await window.AudioEngine.extractPcmFromBytes(bytes, mimeType);
      let finalPcm = extracted.pcm;
      if (state.studioPolish && typeof window.AudioEngine.polishPcm === 'function') {
        finalPcm = await window.AudioEngine.polishPcm(finalPcm, extracted.sampleRate);
      }

      const chunkDur = finalPcm.length / (extracted.sampleRate * extracted.numChannels);
      job.completedChunks.push({
        index: i,
        text: batch.text,
        turns: batch.turns,
        pcm: finalPcm,
        durationSec: chunkDur,
        model,
        mode: job.mode,
        voice: job.defaultVoice,
        voiceMap: job.voiceMap,
        style: job.style,
      });
      job.sampleRate = extracted.sampleRate;
      job.numChannels = extracted.numChannels;
      job.nextIndex = i + 1;

      const donePct = Math.round((job.nextIndex / total) * 100);
      els.progressFill.style.width = `${donePct}%`;
      els.progressPercent.textContent = `${donePct}%`;

      if (i < total - 1) {
        await sleep(1400, signal);
      }
    }

    // Stitch all PCM chunks + generate SRT
    const pcmChunks = job.completedChunks.map((c) => c.pcm);
    const stitched = window.AudioEngine.buildWavBlobFromPcmChunks(
      pcmChunks,
      job.sampleRate,
      job.numChannels,
      job.pauseMs
    );
    const srtText = window.AudioEngine.buildSrt(
      job.completedChunks.map((c) => ({ text: c.text, durationSec: c.durationSec })),
      job.pauseMs
    );

    state.activeChunks = job.completedChunks;
    state.currentHistoryId = null;

    await loadAudioOutput({
      ...stitched,
      voice: job.voice,
      mode: job.mode,
      title: `${job.voice} · "${job.snippet}${job.snippet.length >= 48 ? '...' : ''}"`,
      srtText,
      snippet: job.snippet,
      pauseMs: job.pauseMs,
      persistToHistory: true,
    });

    renderChunksList();
    state.pendingJob = null;

    els.progressLabel.textContent =
      state.lang === 'my'
        ? `ပြီးဆုံးပါပြီ! (စုစုပေါင်း ${job.batches.length} ပိုင်း ပေါင်းစပ်ပြီး)`
        : `Complete! Merged ${job.batches.length} chunk(s).`;

    showToast(
      state.lang === 'my'
        ? 'အသံဖိုင် ထုတ်ပြီးပါပြီ! WAV / MP3 / SRT Download ဆွဲနိုင်ပါပြီ။'
        : 'Audio ready! Download WAV, MP3, or SRT subtitles.'
    );

    els.playerCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    if (err.name === 'AbortError') {
      showError(
        state.lang === 'my'
          ? `အသံထုတ်ခြင်းကို ရပ်တန့်လိုက်ပါပြီ (${job.nextIndex}/${job.batches.length} ပိုင်း ပြီးစီးထားသည်)။`
          : `Generation stopped (${job.nextIndex}/${job.batches.length} chunks completed).`
      );
    } else {
      showError(err.message || String(err));
    }

    if (job.completedChunks.length > 0) {
      const pcmChunks = job.completedChunks.map((c) => c.pcm);
      const partial = window.AudioEngine.buildWavBlobFromPcmChunks(
        pcmChunks,
        job.sampleRate,
        job.numChannels,
        job.pauseMs
      );
      const srtText = window.AudioEngine.buildSrt(
        job.completedChunks.map((c) => ({ text: c.text, durationSec: c.durationSec })),
        job.pauseMs
      );
      state.activeChunks = job.completedChunks;
      await loadAudioOutput({
        ...partial,
        voice: job.voice,
        mode: job.mode,
        title: `${job.voice} (Partial ${job.nextIndex}/${job.batches.length})`,
        srtText,
        pauseMs: job.pauseMs,
        persistToHistory: false,
      });
      renderChunksList();
      if (job.nextIndex < job.batches.length) {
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
  const apiKey = requireApiKey();
  if (!apiKey) return;

  els.previewVoiceBtn.disabled = true;
  const origHtml = els.previewVoiceBtn.innerHTML;
  els.previewVoiceBtn.textContent = '...';

  try {
    const sampleLine =
      state.lang === 'my'
        ? `မင်္ဂလာပါ၊ ကျွန်တော်က ${state.selectedVoice} အသံပါ။ ဒီအသံနဲ့ စာသားတွေကို ကြည်လင်ပြတ်သားစွာ ဖတ်ပြပေးနိုင်ပါတယ်။`
        : `Hello! This is the ${state.selectedVoice} voice. I can read your scripts clearly and naturally.`;

    const { bytes, mimeType } = await window.AIFeatures.callGeminiTtsBatch({
      apiKey,
      turns: [{ speaker: 'Narrator', text: sampleLine }],
      voiceMap: { Narrator: state.selectedVoice },
      defaultVoice: state.selectedVoice,
      defaultStyle: getSelectedStylePrompt(),
      model: 'gemini-3.8-flash-lite-tts',
      lang: state.lang,
    });

    const extracted = await window.AudioEngine.extractPcmFromBytes(bytes, mimeType);
    let finalPcm = extracted.pcm;
    if (state.studioPolish && typeof window.AudioEngine.polishPcm === 'function') {
      finalPcm = await window.AudioEngine.polishPcm(finalPcm, extracted.sampleRate);
    }
    const wav = window.AudioEngine.buildWavBlobFromPcmChunks([finalPcm], extracted.sampleRate, extracted.numChannels, 0);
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

// ===== MP3 Download Handler =====
async function handleDownloadMp3() {
  if (!state.activeChunks.length && !state.currentWavBlob) return;

  els.downloadMp3Btn.disabled = true;
  const origText = els.downloadMp3Text.textContent;
  els.downloadMp3Text.textContent = t('encodingMp3');

  try {
    let pcmChunks = [];
    let sampleRate = state.currentSampleRate || 24000;
    let pauseMs = state.currentPauseMs || 0;

    if (state.activeChunks.length > 0) {
      pcmChunks = state.activeChunks.map((c) => c.pcm);
    } else if (state.currentWavBlob) {
      const ab = await state.currentWavBlob.arrayBuffer();
      const extracted = await window.AudioEngine.extractPcmFromBytes(new Uint8Array(ab), 'audio/wav');
      pcmChunks = [extracted.pcm];
      sampleRate = extracted.sampleRate;
      pauseMs = 0;
    }

    const mp3 = window.AudioEngine.encodeMp3FromPcmChunks(pcmChunks, sampleRate, pauseMs);
    triggerDownloadBlob(mp3.blob, `${state.currentFilenameBase}.mp3`);
    showToast(t('toastMp3Ready'));
  } catch (err) {
    showError(err.message || String(err));
  } finally {
    els.downloadMp3Btn.disabled = false;
    els.downloadMp3Text.textContent = origText;
  }
}

// ===== Event Wiring & Initialization =====
function init() {
  // Restore saved API key, Studio Polish toggle, draft text
  if (state.apiKey) {
    els.apiKeyInput.value = state.apiKey;
  }
  els.studioPolishToggle.checked = state.studioPolish;

  const savedDraft = localStorage.getItem('gtts_draft_text');
  if (savedDraft) {
    els.textInput.value = savedDraft;
  }

  applyLanguage();
  setMode(state.mode);
  loadHistoryFromDB();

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

  // Mode tabs
  els.modeSingleBtn.addEventListener('click', () => setMode('single'));
  els.modeDialogueBtn.addEventListener('click', () => setMode('dialogue'));
  els.dialogueSampleBtn.addEventListener('click', () => {
    els.textInput.value = SAMPLE_DIALOGUES[state.lang] || SAMPLE_DIALOGUES.my;
    refreshSpeakerMapping();
    updateTextStats();
  });

  // AI Script Tools Toolbar
  document.querySelectorAll('.ai-tool-btn[data-ai-mode]').forEach((btn) => {
    btn.addEventListener('click', () => runAiScriptTool(btn.dataset.aiMode));
  });
  els.aiUndoBtn.addEventListener('click', () => {
    if (state.undoText !== null) {
      els.textInput.value = state.undoText;
      state.undoText = null;
      els.aiUndoBtn.classList.add('hidden');
      if (state.mode === 'dialogue') refreshSpeakerMapping();
      updateTextStats();
      showToast(t('toastUndoDone'));
    }
  });

  // Studio Mic Polish toggle
  els.studioPolishToggle.addEventListener('change', () => {
    state.studioPolish = els.studioPolishToggle.checked;
    localStorage.setItem('gtts_studio_polish', String(state.studioPolish));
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

  // Google AI Studio 1-click flow
  els.getApiKeyBtn.addEventListener('click', () => {
    state.wentToStudio = true;
  });
  window.addEventListener('focus', () => {
    if (state.wentToStudio && !state.apiKey.trim()) {
      els.pasteKeyBtn.classList.add('btn-pulse');
      els.apiHintMsg.textContent = t('returningHint');
      els.apiHintMsg.classList.remove('hidden');
      state.wentToStudio = false;
    }
  });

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
  els.textInput.addEventListener('input', () => {
    if (state.mode === 'dialogue') refreshSpeakerMapping();
    updateTextStats();
  });
  els.chunkSizeSelect.addEventListener('change', updateTextStats);

  els.txtFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    els.textInput.value = content;
    if (state.mode === 'dialogue') refreshSpeakerMapping();
    updateTextStats();
    e.target.value = '';
  });

  els.sampleTextBtn.addEventListener('click', () => {
    if (state.mode === 'dialogue') {
      els.textInput.value = SAMPLE_DIALOGUES[state.lang] || SAMPLE_DIALOGUES.my;
      refreshSpeakerMapping();
    } else {
      els.textInput.value = SAMPLE_TEXTS[state.lang] || SAMPLE_TEXTS.my;
    }
    updateTextStats();
  });

  els.clearTextBtn.addEventListener('click', () => {
    els.textInput.value = '';
    state.pendingJob = null;
    els.resumeBtn.classList.add('hidden');
    if (state.mode === 'dialogue') refreshSpeakerMapping();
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

  // Generation actions
  els.generateBtn.addEventListener('click', () => runGeneration(false));
  els.resumeBtn.addEventListener('click', () => runGeneration(true));
  els.cancelBtn.addEventListener('click', () => {
    if (state.abortController) state.abortController.abort();
  });
  els.previewVoiceBtn.addEventListener('click', previewSelectedVoice);

  // Chunks Card collapse/expand
  els.toggleChunksBtn.addEventListener('click', () => {
    const collapsed = els.chunksList.classList.toggle('hidden');
    els.toggleChunksBtn.classList.toggle('rotated', collapsed);
  });

  // Clear All History
  els.clearHistoryBtn.addEventListener('click', async () => {
    try {
      if (window.HistoryDB && typeof window.HistoryDB.clearAll === 'function') {
        await window.HistoryDB.clearAll();
      }
    } catch (e) {
      console.warn('HistoryDB clearAll failed:', e);
    }
    state.history.forEach((h) => {
      if (h.url) URL.revokeObjectURL(h.url);
    });
    state.history = [];
    renderHistory();
  });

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

  // Download buttons: WAV, MP3, SRT
  els.downloadWavBtn.addEventListener('click', () => {
    if (!state.currentWavBlob) return;
    triggerDownloadBlob(state.currentWavBlob, `${state.currentFilenameBase}.wav`);
  });

  els.downloadMp3Btn.addEventListener('click', handleDownloadMp3);

  els.downloadSrtBtn.addEventListener('click', () => {
    if (!state.currentSrtText) return;
    const srtBlob = new Blob([state.currentSrtText], { type: 'text/plain;charset=utf-8' });
    triggerDownloadBlob(srtBlob, `${state.currentFilenameBase}.srt`);
    showToast(t('toastSrtReady'));
  });

  window.addEventListener('resize', () => {
    const dur = els.audioEl.duration || 0;
    const cur = els.audioEl.currentTime || 0;
    drawWaveform(dur > 0 ? cur / dur : 0);
  });
}

init();
