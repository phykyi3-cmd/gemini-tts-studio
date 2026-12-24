/**
 * Gemini TTS Studio — Minimalist Light Mode UI Integrator
 * Connects clean Apple/ElevenLabs-inspired studio UI with:
 * window.AudioEngine, window.HistoryDB, and window.AIFeatures.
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

// ===== Translations (Burmese Default + English) =====
const I18N = {
  my: {
    apiKeyShort: 'API Key',
    apiConnectedShort: 'ချိတ်ပြီး',
    historyShort: 'History',
    apiNoticeText: 'API Key မထည့်ရသေးပါ',
    apiNoticeBtn: 'API Key ချိတ်ဆက်ရန် →',
    apiTitle: 'Google AI Studio API Key',
    apiDesc: 'သင့် API Key ကို သင့် Browser ထဲမှာပဲ သိမ်းထားပြီး Google API ဆီ တိုက်ရိုက်ချိတ်ဆက်ပေးပါတယ်။',
    getApiKeyBtn: 'Google AI Studio မှ API Key ယူရန်',
    pasteBtn: 'Paste',
    clearBtn: 'ဖျက်ရန်',
    doneBtn: 'ပြီးပါပြီ',
    step1: 'အပေါ်က ခလုတ်ကိုနှိပ်ပြီး Google AI Studio သို့သွားပါ',
    step2: '"Create API key" နှိပ်ပြီး Key ကို Copy ကူးပါ',
    step3: 'ဒီနေရာပြန်လာပြီး Paste ခလုတ်နှိပ်လိုက်ရုံပါပဲ',
    modeSingle: 'တစ်ဦးတည်း',
    modeDialogue: 'စကားပြော',
    aiMenuBtn: '✨ AI ပြင်ရန် ▾',
    aiWorking: '✨ AI ပြင်နေ...',
    aiClean: 'Clean Script (စာသားရှင်းရန်)',
    aiTransMy: '→ မြန်မာဘာသာပြန်',
    aiTransEn: '→ English Translate',
    aiDialogue: '→ Podcast Dialogue',
    aiUndo: '↩ Undo',
    uploadTxt: 'ဖိုင် (.txt)',
    sampleBtn: 'နမူနာ',
    dialogueSampleBtn: 'Dialogue နမူနာ',
    dialogueEmpty: '"Host: စာသား" ပုံစံဖြင့် ရေးပါ (ဥပမာ Host: မင်္ဂလာပါ)',
    settingsShort: 'ချိန်ညှိချက်',
    polishLabel: 'Studio Mic Polish (EQ + Compressor + Loudness)',
    polishDesc: 'အသံကို ပိုမိုကြည်လင်နွေးထွေးအောင် ညှိပေးမည်',
    modelLabel: 'Model',
    chunkSizeLabel: 'တစ်ပိုင်း စာလုံးရေ',
    pauseLabel: 'အပိုင်းကြား ရပ်ချိန်',
    styleNatural: 'သဘာဝ',
    styleStory: 'ပုံပြော',
    styleNews: 'သတင်း',
    styleComedy: 'ဟာသ',
    styleCalm: 'အေးဆေး',
    styleDramatic: 'ရုပ်ရှင်',
    styleCustom: 'Custom',
    charsUnit: 'စာလုံး',
    cancelBtn: 'ရပ်ရန်',
    resumeBtn: 'ဆက်ထုတ်ရန်',
    generateBtn: 'အသံဖိုင် ထုတ်မည်',
    generatingBtn: 'ထုတ်နေပါသည်...',
    encodingMp3: 'MP3...',
    chunksAccordionLabel: (n) => `အပိုင်းအလိုက် ပြင်ရန် / ပြန်ထုတ်ရန် (${n} ပိုင်း)`,
    chunkPlay: 'နားထောင်',
    chunkRegen: 'ပြန်ထုတ်',
    chunkRegening: 'ထုတ်နေ...',
    voiceTitle: 'အသံရွေးချယ်ရန်',
    filterAll: 'အားလုံး (18)',
    filterMale: 'အမျိုးသား',
    filterFemale: 'အမျိုးသမီး',
    historyTitle: 'ထုတ်ထားပြီးသော အသံဖိုင်များ',
    clearHistoryBtn: 'အားလုံးဖျက်',
    historyEmpty: 'သိမ်းထားသော အသံဖိုင် မရှိသေးပါ။',
    toastKeySaved: 'API Key သိမ်းဆည်းပြီးပါပြီ!',
    toastKeyCleared: 'API Key ဖျက်လိုက်ပါပြီ',
    toastPasteFail: 'Clipboard မှ Paste မလုပ်နိုင်ပါ — Ctrl+V / Cmd+V ဖြင့် ထည့်ပေးပါ',
    toastAiDone: 'AI ဖြင့် စာသားပြုပြင်ပြီးပါပြီ!',
    toastUndoDone: 'မူလစာသားသို့ ပြန်ပြောင်းပြီးပါပြီ',
    toastMp3Ready: 'MP3 ဖိုင် Download ဆွဲပြီးပါပြီ!',
    toastSrtReady: 'Subtitle (.srt) Download ဆွဲပြီးပါပြီ!',
    toastChunkUpdated: 'အပိုင်း ပြန်ထုတ်ပြီး ပေါင်းစပ်ပြီးပါပြီ!',
    errNoText: 'အသံပြောင်းလိုသော စာသား အရင်ထည့်ပေးပါ။',
    returningHint: 'Google AI Studio မှ Key Copy ကူးပြီးပြီဆိုရင် Paste ခလုတ်ကို နှိပ်လိုက်ပါ!',
  },
  en: {
    apiKeyShort: 'API Key',
    apiConnectedShort: 'Connected',
    historyShort: 'History',
    apiNoticeText: 'API Key not connected yet',
    apiNoticeBtn: 'Connect API Key →',
    apiTitle: 'Google AI Studio API Key',
    apiDesc: 'Your API key is stored locally in your browser and sent directly to Google Gemini API.',
    getApiKeyBtn: 'Get API Key from Google AI Studio',
    pasteBtn: 'Paste',
    clearBtn: 'Clear',
    doneBtn: 'Done',
    step1: 'Click the button above to open Google AI Studio',
    step2: 'Click "Create API key" and copy your key',
    step3: 'Come back here and click Paste to connect',
    modeSingle: 'Single',
    modeDialogue: 'Dialogue',
    aiMenuBtn: '✨ AI Tools ▾',
    aiWorking: '✨ Working...',
    aiClean: 'Clean Script',
    aiTransMy: '→ Burmese',
    aiTransEn: '→ English',
    aiDialogue: '→ Podcast Dialogue',
    aiUndo: '↩ Undo',
    uploadTxt: 'Upload .txt',
    sampleBtn: 'Sample',
    dialogueSampleBtn: 'Dialogue Sample',
    dialogueEmpty: 'Format lines as "Host: text" to assign voices',
    settingsShort: 'Settings',
    polishLabel: 'Studio Mic Polish (EQ + Compressor + Loudness)',
    polishDesc: 'Enhances vocal clarity, warmth, and broadcast loudness',
    modelLabel: 'Model',
    chunkSizeLabel: 'Chunk Size',
    pauseLabel: 'Chunk Pause',
    styleNatural: 'Natural',
    styleStory: 'Storyteller',
    styleNews: 'News',
    styleComedy: 'Comedy',
    styleCalm: 'Calm',
    styleDramatic: 'Dramatic',
    styleCustom: 'Custom',
    charsUnit: 'chars',
    cancelBtn: 'Stop',
    resumeBtn: 'Resume',
    generateBtn: 'Generate Speech',
    generatingBtn: 'Generating...',
    encodingMp3: 'MP3...',
    chunksAccordionLabel: (n) => `Edit / Re-generate Chunks (${n})`,
    chunkPlay: 'Play',
    chunkRegen: 'Re-generate',
    chunkRegening: 'Working...',
    voiceTitle: 'Choose Voice',
    filterAll: 'All (18)',
    filterMale: 'Male',
    filterFemale: 'Female',
    historyTitle: 'Saved Audio History',
    clearHistoryBtn: 'Clear All',
    historyEmpty: 'No saved audio yet.',
    toastKeySaved: 'API Key saved!',
    toastKeyCleared: 'API Key cleared',
    toastPasteFail: 'Clipboard blocked — press Ctrl+V / Cmd+V in the box',
    toastAiDone: 'Script updated with AI!',
    toastUndoDone: 'Previous script restored',
    toastMp3Ready: 'MP3 downloaded!',
    toastSrtReady: 'Subtitle (.srt) downloaded!',
    toastChunkUpdated: 'Chunk re-generated and re-stitched!',
    errNoText: 'Please enter some text first.',
    returningHint: 'Welcome back! Click the highlighted Paste button to insert your key.',
  },
};

const SAMPLE_TEXTS = {
  my: `မင်္ဂလာပါ! Gemini TTS Studio မှ ကြိုဆိုပါတယ်။

ဒီနေရာမှာ စာလုံးရေ ဘယ်လောက်ပဲ ထည့်ထည့် အလိုအလျောက် အပိုင်းခွဲပြီး ကြည်လင်ပြတ်သားတဲ့ အသံဖိုင် တစ်ဖိုင်တည်းအဖြစ် ပြန်ပေါင်းထုတ်ပေးနိုင်ပါတယ်။ ကြိုက်နှစ်သက်ရာ အသံကို ရွေးချယ်ပြီး WAV၊ MP3 နဲ့ SRT စာတန်းထိုးတွေပါ ချက်ချင်း Download ဆွဲလို့ရပါပြီ။`,
  en: `Welcome to Gemini TTS Studio!

Paste a single sentence or an entire ten-thousand-word script. It automatically splits your text at natural boundaries, synthesizes every part with studio polish, and exports WAV, MP3, and synced SRT subtitles in one click.`,
};

const SAMPLE_DIALOGUES = {
  my: `Host: မင်္ဂလာပါ! ဒီနေ့ Podcast အစီအစဉ်ကနေ ကြိုဆိုပါတယ်။
Guest: မင်္ဂလာပါဗျာ၊ ဒီနေ့ ဘယ်အကြောင်းအရာကို ဆွေးနွေးကြမှာလဲ။
Host: AI အသံနည်းပညာတွေ ဘယ်လောက်တောင် သဘာဝကျလာပြီလဲဆိုတာ ပြောပြပေးချင်ပါတယ်။
Guest: တကယ်ကို အံ့ဩစရာပါပဲ! အခုဆိုရင် စကားပြောခန်းတွေကိုပါ တိုက်ရိုက် အသံထုတ်နိုင်နေပြီနော်။`,
  en: `Host: Welcome back to Tech Pulse! Today we have a special demo.
Guest: Thanks for having me! Are we testing live multi-speaker AI voices?
Host: Yes! Each speaker automatically gets their own studio-polished voice.
Guest: And it exports MP3 and SRT subtitles in one click. That is awesome!`,
};

// ===== App State =====
const state = {
  lang: localStorage.getItem('gtts_lang') || 'my',
  apiKey: localStorage.getItem('gtts_api_key') || '',
  selectedVoice: localStorage.getItem('gtts_voice') || 'Puck',
  genderFilter: 'all',
  mode: localStorage.getItem('gtts_mode') || 'single',
  studioPolish: localStorage.getItem('gtts_studio_polish') !== 'false',
  speakerVoiceMap: {},
  detectedSpeakers: [],
  undoText: null,
  isAiTransforming: false,
  isGenerating: false,
  abortController: null,
  wentToStudio: false,

  currentWavBlob: null,
  currentWavUrl: null,
  currentSrtText: '',
  currentFilenameBase: 'gemini-tts',
  currentWaveformPeaks: [],
  currentSampleRate: 24000,
  currentNumChannels: 1,
  currentPauseMs: 180,
  currentHistoryId: null,

  activeChunks: [],
  chunkPreviewAudio: null,
  history: [],
  pendingJob: null,
};

// ===== DOM Elements =====
const $ = (id) => document.getElementById(id);

const els = {
  apiKeyOpenBtn: $('apiKeyOpenBtn'),
  apiStatusText: $('apiStatusText'),
  historyOpenBtn: $('historyOpenBtn'),
  historyBadge: $('historyBadge'),
  langMy: $('langMy'),
  langEn: $('langEn'),

  apiNoticeBar: $('apiNoticeBar'),
  apiNoticeConnectBtn: $('apiNoticeConnectBtn'),

  modeSingleBtn: $('modeSingleBtn'),
  modeDialogueBtn: $('modeDialogueBtn'),
  aiMenuBtn: $('aiMenuBtn'),
  aiMenuBtnText: $('aiMenuBtnText'),
  aiMenuDropdown: $('aiMenuDropdown'),
  aiUndoDivider: $('aiUndoDivider'),
  aiUndoMenuBtn: $('aiUndoMenuBtn'),
  aiUndoInlineBtn: $('aiUndoInlineBtn'),

  txtFileInput: $('txtFileInput'),
  sampleTextBtn: $('sampleTextBtn'),
  clearTextBtn: $('clearTextBtn'),

  dialoguePanel: $('dialoguePanel'),
  speakerMappingList: $('speakerMappingList'),
  dialogueSampleBtn: $('dialogueSampleBtn'),

  textInput: $('textInput'),
  customStyleWrap: $('customStyleWrap'),
  customStyleInput: $('customStyleInput'),

  advancedPanel: $('advancedPanel'),
  toggleAdvancedBtn: $('toggleAdvancedBtn'),
  studioPolishToggle: $('studioPolishToggle'),
  modelSelect: $('modelSelect'),
  chunkSizeSelect: $('chunkSizeSelect'),
  pauseMsSelect: $('pauseMsSelect'),

  openVoiceModalBtn: $('openVoiceModalBtn'),
  selectedVoiceLabel: $('selectedVoiceLabel'),
  previewVoiceBtn: $('previewVoiceBtn'),
  stylePresetSelect: $('stylePresetSelect'),

  charCountText: $('charCountText'),
  cancelBtn: $('cancelBtn'),
  resumeBtn: $('resumeBtn'),
  generateBtn: $('generateBtn'),
  generateBtnText: $('generateBtnText'),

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

  chunksDetails: $('chunksDetails'),
  chunksSummaryText: $('chunksSummaryText'),
  chunksList: $('chunksList'),

  // Modals & Drawer
  apiModal: $('apiModal'),
  closeApiModalBtn: $('closeApiModalBtn'),
  doneApiModalBtn: $('doneApiModalBtn'),
  getApiKeyBtn: $('getApiKeyBtn'),
  apiKeyInput: $('apiKeyInput'),
  toggleKeyVisBtn: $('toggleKeyVisBtn'),
  pasteKeyBtn: $('pasteKeyBtn'),
  clearKeyBtn: $('clearKeyBtn'),
  apiHintMsg: $('apiHintMsg'),

  voiceModal: $('voiceModal'),
  closeVoiceModalBtn: $('closeVoiceModalBtn'),
  voiceGrid: $('voiceGrid'),

  historyDrawerBackdrop: $('historyDrawerBackdrop'),
  closeHistoryDrawerBtn: $('closeHistoryDrawerBtn'),
  clearHistoryBtn: $('clearHistoryBtn'),
  historyCount: $('historyCount'),
  historyList: $('historyList'),

  toast: $('toast'),
};

// ===== Utilities =====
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

function getSelectedStylePrompt() {
  const preset = els.stylePresetSelect.value;
  if (preset === 'custom') {
    return els.customStyleInput.value.trim() || STYLE_PROMPTS.natural;
  }
  return STYLE_PROMPTS[preset] || STYLE_PROMPTS.natural;
}

// ===== Modals & Drawer Controls =====
function openApiModal() {
  els.apiModal.classList.remove('hidden');
  setTimeout(() => els.apiKeyInput.focus(), 40);
}

function closeApiModal() {
  els.apiModal.classList.add('hidden');
}

function openVoiceModal() {
  renderVoices();
  els.voiceModal.classList.remove('hidden');
}

function closeVoiceModal() {
  els.voiceModal.classList.add('hidden');
}

function openHistoryDrawer() {
  renderHistory();
  els.historyDrawerBackdrop.classList.remove('hidden');
}

function closeHistoryDrawer() {
  els.historyDrawerBackdrop.classList.add('hidden');
}

function closeAiDropdown() {
  els.aiMenuDropdown.classList.add('hidden');
  els.aiMenuBtn.setAttribute('aria-expanded', 'false');
}

function requireApiKey() {
  const apiKey = state.apiKey.trim();
  if (!apiKey) {
    openApiModal();
    return null;
  }
  return apiKey;
}

// ===== Mode & Speaker Mapping =====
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
  if (isDialogue) refreshSpeakerMapping();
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
        ? 'အသံပြောင်းလိုသော စာသားကို ဒီနေရာမှာ ရေးထည့် သို့မဟုတ် Paste ချလိုက်ပါ...'
        : 'Type or paste your text here (Burmese, English, or any language)...';
  }
}

function refreshSpeakerMapping() {
  if (!window.AIFeatures) return;
  const text = els.textInput.value;
  const parsed = window.AIFeatures.parseDialogueTurns(text);
  state.detectedSpeakers = parsed.speakers || [];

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
    const empty = document.createElement('span');
    empty.className = 'speaker-empty';
    empty.textContent = t('dialogueEmpty');
    els.speakerMappingList.appendChild(empty);
    return;
  }

  for (const spk of state.detectedSpeakers) {
    const chip = document.createElement('div');
    chip.className = 'speaker-chip';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'speaker-chip-name';
    nameSpan.title = spk;
    nameSpan.textContent = spk;

    const arrow = document.createElement('span');
    arrow.className = 'speaker-arrow';
    arrow.textContent = '→';

    const select = document.createElement('select');
    select.className = 'speaker-voice-select';
    select.setAttribute('aria-label', `Voice for ${spk}`);

    for (const v of VOICES) {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = v.id;
      if (state.speakerVoiceMap[spk] === v.id) opt.selected = true;
      select.appendChild(opt);
    }

    select.addEventListener('change', () => {
      state.speakerVoiceMap[spk] = select.value;
    });

    chip.appendChild(nameSpan);
    chip.appendChild(arrow);
    chip.appendChild(select);
    els.speakerMappingList.appendChild(chip);
  }
}

// ===== AI Script Tools =====
function updateUndoButtons() {
  const hasUndo = state.undoText !== null;
  els.aiUndoInlineBtn.classList.toggle('hidden', !hasUndo);
  els.aiUndoMenuBtn.classList.toggle('hidden', !hasUndo);
  els.aiUndoDivider.classList.toggle('hidden', !hasUndo);
}

function performUndo() {
  if (state.undoText === null) return;
  els.textInput.value = state.undoText;
  state.undoText = null;
  updateUndoButtons();
  closeAiDropdown();
  if (state.mode === 'dialogue') refreshSpeakerMapping();
  updateTextStats();
  showToast(t('toastUndoDone'));
}

async function runAiScriptTool(mode) {
  closeAiDropdown();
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
  els.aiMenuBtn.disabled = true;
  els.aiMenuBtnText.textContent = t('aiWorking');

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
      updateUndoButtons();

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
    els.aiMenuBtn.disabled = false;
    els.aiMenuBtnText.textContent = t('aiMenuBtn');
  }
}

// ===== UI Rendering =====
function updateSelectedVoiceButton() {
  const v = VOICES.find((item) => item.id === state.selectedVoice) || VOICES[0];
  const gLabel =
    v.gender === 'male'
      ? (state.lang === 'my' ? 'ကျား' : 'M')
      : (state.lang === 'my' ? 'မ' : 'F');
  els.selectedVoiceLabel.textContent = `${v.id} · ${gLabel}`;
}

function updateApiStatusUI() {
  const hasKey = state.apiKey.trim().length > 10;
  els.apiKeyOpenBtn.classList.toggle('connected', hasKey);
  els.apiKeyOpenBtn.classList.toggle('disconnected', !hasKey);
  els.apiStatusText.textContent = hasKey ? t('apiConnectedShort') : t('apiKeyShort');
  els.apiNoticeBar.classList.toggle('hidden', hasKey);

  if (hasKey) {
    els.pasteKeyBtn.classList.remove('btn-pulse');
    els.apiHintMsg.classList.add('hidden');
  }
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  els.langMy.classList.toggle('active', state.lang === 'my');
  els.langEn.classList.toggle('active', state.lang === 'en');

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    const val = key ? t(key) : null;
    if (typeof val === 'string') node.textContent = val;
  });

  els.apiKeyInput.placeholder =
    state.lang === 'my'
      ? 'AIzaSy... (API Key ကို Paste ချပါ)'
      : 'AIzaSy... (Paste your API Key)';

  updateTextPlaceholder();
  updateApiStatusUI();
  updateSelectedVoiceButton();
  updateTextStats();
  if (state.mode === 'dialogue') renderSpeakerMapping();
  if (state.activeChunks.length) renderChunksList();
  renderHistory();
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
        ? (state.lang === 'my' ? 'ကျား' : 'Male')
        : (state.lang === 'my' ? 'မ' : 'Female');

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
      updateSelectedVoiceButton();
      closeVoiceModal();
    });

    els.voiceGrid.appendChild(btn);
  }
}

function updateTextStats() {
  const text = els.textInput.value;
  localStorage.setItem('gtts_draft_text', text);
  const chars = text.length;
  els.charCountText.textContent = `${chars.toLocaleString()} ${t('charsUnit')}`;
}

// ===== Light-Mode Waveform Visualization =====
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
    const barH = Math.max(4, peaks[i] * (h - 8));
    const y = (h - barH) / 2;
    const isPlayed = i / barCount <= progressRatio;

    ctx.fillStyle = isPlayed ? '#818cf8' : 'rgba(148, 163, 184, 0.28)';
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
  const count = state.history.length;
  els.historyCount.textContent = String(count);
  els.historyBadge.textContent = String(count);
  els.historyBadge.classList.toggle('hidden', count === 0);
  els.clearHistoryBtn.classList.toggle('hidden', count === 0);

  els.historyList.innerHTML = '';
  if (!count) {
    const empty = document.createElement('div');
    empty.className = 'history-empty';
    empty.textContent = t('historyEmpty');
    els.historyList.appendChild(empty);
    return;
  }

  for (const item of state.history) {
    const row = document.createElement('div');
    row.className = 'history-item';

    const modeBadge = item.mode === 'dialogue' ? 'Dialogue · ' : '';
    const hasSrt = Boolean(item.srtText && item.srtText.trim());

    row.innerHTML = `
      <div>
        <div class="history-item-title">${escapeHtml(item.title)}</div>
        <div class="history-item-meta">${escapeHtml(modeBadge)}${escapeHtml(item.voice)} · ${formatTime(item.durationSec)} · ${item.sizeMB} MB</div>
      </div>
      <div class="history-item-actions">
        <button class="btn btn-primary btn-sm" data-action="play" type="button">Play</button>
        <button class="btn btn-outline btn-sm" data-action="wav" type="button">WAV ↓</button>
        <button class="btn btn-outline btn-sm" data-action="srt" type="button" ${hasSrt ? '' : 'disabled'}>SRT ↓</button>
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
      els.chunksDetails.classList.add('hidden');

      els.audioEl.src = item.url;
      els.audioTitle.textContent = item.title;
      els.audioSpecs.textContent = `WAV · ${(state.currentSampleRate / 1000).toFixed(0)} kHz · ${formatTime(item.durationSec)} · ${item.sizeMB} MB`;
      els.totalTime.textContent = formatTime(item.durationSec);
      els.downloadSrtBtn.disabled = !state.currentSrtText;
      els.playerCard.classList.remove('hidden');
      closeHistoryDrawer();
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

// ===== Per-Chunk Editor inside Player Accordion =====
function renderChunksList() {
  if (!state.activeChunks.length) {
    els.chunksDetails.classList.add('hidden');
    return;
  }

  els.chunksDetails.classList.remove('hidden');
  const labelFn = t('chunksAccordionLabel');
  els.chunksSummaryText.textContent = typeof labelFn === 'function'
    ? labelFn(state.activeChunks.length)
    : `Chunks (${state.activeChunks.length})`;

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
          <button class="btn btn-outline btn-sm" data-action="play-chunk" type="button">▶ ${escapeHtml(t('chunkPlay'))}</button>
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

// ===== Main Speech Generation Flow =====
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
    els.progressPanel.classList.add('hidden');

    showToast(
      state.lang === 'my'
        ? 'အသံဖိုင် ထုတ်ပြီးပါပြီ!'
        : 'Audio generated and ready!'
    );

    els.playerCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    if (err.name === 'AbortError') {
      showError(
        state.lang === 'my'
          ? `ရပ်တန့်လိုက်ပါပြီ (${job.nextIndex}/${job.batches.length} ပိုင်း ပြီးစီးထားသည်)။`
          : `Stopped (${job.nextIndex}/${job.batches.length} chunks completed).`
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
  els.previewVoiceBtn.textContent = '…';

  try {
    const sampleLine =
      state.lang === 'my'
        ? `မင်္ဂလာပါ၊ ကျွန်တော်က ${state.selectedVoice} အသံပါ။`
        : `Hello! This is the ${state.selectedVoice} voice.`;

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

// ===== Init & Event Wiring =====
function init() {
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

  // Topbar Modals & Drawer
  els.apiKeyOpenBtn.addEventListener('click', openApiModal);
  els.apiNoticeConnectBtn.addEventListener('click', openApiModal);
  els.closeApiModalBtn.addEventListener('click', closeApiModal);
  els.doneApiModalBtn.addEventListener('click', closeApiModal);
  els.apiModal.addEventListener('click', (e) => {
    if (e.target === els.apiModal) closeApiModal();
  });

  els.openVoiceModalBtn.addEventListener('click', openVoiceModal);
  els.closeVoiceModalBtn.addEventListener('click', closeVoiceModal);
  els.voiceModal.addEventListener('click', (e) => {
    if (e.target === els.voiceModal) closeVoiceModal();
  });

  els.historyOpenBtn.addEventListener('click', openHistoryDrawer);
  els.closeHistoryDrawerBtn.addEventListener('click', closeHistoryDrawer);
  els.historyDrawerBackdrop.addEventListener('click', (e) => {
    if (e.target === els.historyDrawerBackdrop) closeHistoryDrawer();
  });

  // Escape closes modals, drawer, and dropdown
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeApiModal();
      closeVoiceModal();
      closeHistoryDrawer();
      closeAiDropdown();
    }
  });

  // Mode segmented switcher
  els.modeSingleBtn.addEventListener('click', () => setMode('single'));
  els.modeDialogueBtn.addEventListener('click', () => setMode('dialogue'));
  els.dialogueSampleBtn.addEventListener('click', () => {
    els.textInput.value = SAMPLE_DIALOGUES[state.lang] || SAMPLE_DIALOGUES.my;
    refreshSpeakerMapping();
    updateTextStats();
  });

  // AI Dropdown menu
  els.aiMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = els.aiMenuDropdown.classList.toggle('hidden');
    els.aiMenuBtn.setAttribute('aria-expanded', String(!isHidden));
  });
  document.addEventListener('click', (e) => {
    if (!els.aiMenuDropdown.contains(e.target) && e.target !== els.aiMenuBtn) {
      closeAiDropdown();
    }
  });
  document.querySelectorAll('.dropdown-item[data-ai-mode]').forEach((btn) => {
    btn.addEventListener('click', () => runAiScriptTool(btn.dataset.aiMode));
  });
  els.aiUndoMenuBtn.addEventListener('click', performUndo);
  els.aiUndoInlineBtn.addEventListener('click', performUndo);

  // Advanced settings toggle
  els.toggleAdvancedBtn.addEventListener('click', () => {
    const isHidden = els.advancedPanel.classList.toggle('hidden');
    els.toggleAdvancedBtn.classList.toggle('active-toggle', !isHidden);
    els.toggleAdvancedBtn.setAttribute('aria-expanded', String(!isHidden));
  });

  // Studio Mic Polish toggle
  els.studioPolishToggle.addEventListener('change', () => {
    state.studioPolish = els.studioPolishToggle.checked;
    localStorage.setItem('gtts_studio_polish', String(state.studioPolish));
  });

  // Google AI Studio 1-click flow + focus Paste highlight
  els.getApiKeyBtn.addEventListener('click', () => {
    state.wentToStudio = true;
  });
  window.addEventListener('focus', () => {
    if (state.wentToStudio && !state.apiKey.trim()) {
      openApiModal();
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

  // Voice modal gender filter tabs
  document.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.genderFilter = btn.dataset.gender;
      renderVoices();
    });
  });

  // Style custom input toggle
  els.stylePresetSelect.addEventListener('change', () => {
    els.customStyleWrap.classList.toggle('hidden', els.stylePresetSelect.value !== 'custom');
  });

  // Generation & Preview
  els.generateBtn.addEventListener('click', () => runGeneration(false));
  els.resumeBtn.addEventListener('click', () => runGeneration(true));
  els.cancelBtn.addEventListener('click', () => {
    if (state.abortController) state.abortController.abort();
  });
  els.previewVoiceBtn.addEventListener('click', previewSelectedVoice);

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

  // Downloads: WAV, MP3, SRT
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
