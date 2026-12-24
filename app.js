/**
 * Gemini TTS Studio — Native App-Shell + AI Script Director
 * Connects Mobile/Tablet/Desktop Dark Studio UI with:
 * window.AudioEngine, window.HistoryDB, and window.AIFeatures.
 */

// ===== Voice Catalog (18 Gemini Prebuilt Voices) =====
const VOICES = [
  { id: 'Puck',       gender: 'male',   grad: 'linear-gradient(135deg,#6366f1,#3b82f6)', my: 'သွက်လက်တက်ကြွ · ပုံပြောသံ',     en: 'Upbeat, energetic storyteller' },
  { id: 'Charon',     gender: 'male',   grad: 'linear-gradient(135deg,#334155,#1e293b)', my: 'တည်ငြိမ်နက်ရှိုင်း · ဗဟုသုတ',    en: 'Deep, calm, informative' },
  { id: 'Fenrir',     gender: 'male',   grad: 'linear-gradient(135deg,#f97316,#dc2626)', my: 'အားမာန်ပါ · စိတ်လှုပ်ရှားဖွယ်',   en: 'Bold, excitable, dramatic' },
  { id: 'Orus',       gender: 'male',   grad: 'linear-gradient(135deg,#0f766e,#0d9488)', my: 'ခိုင်မာလေးနက် · မှတ်တမ်းသံ',     en: 'Firm, authoritative narrator' },
  { id: 'Enceladus',  gender: 'male',   grad: 'linear-gradient(135deg,#0284c7,#38bdf8)', my: 'နူးညံ့သိမ်မွေ့ · ရုပ်ရှင်ဆန်',    en: 'Soft, breathy, cinematic' },
  { id: 'Iapetus',    gender: 'male',   grad: 'linear-gradient(135deg,#4f46e5,#7c3aed)', my: 'ကြည်လင်ပြတ်သား · ရှင်းလင်း',    en: 'Clear, crisp delivery' },
  { id: 'Umbriel',    gender: 'male',   grad: 'linear-gradient(135deg,#d97706,#f59e0b)', my: 'ဖော်ရွေနွေးထွေး · အေးဆေး',      en: 'Easy-going, warm tone' },
  { id: 'Algieba',    gender: 'male',   grad: 'linear-gradient(135deg,#059669,#10b981)', my: 'ချောမွေ့ညက်ညော · ပရော်ဖက်ရှင်နယ်', en: 'Smooth, polished voice' },
  { id: 'Algenib',    gender: 'male',   grad: 'linear-gradient(135deg,#475569,#64748b)', my: 'ရင့်ကျက်တည်ကြည် · ဩဇာရှိ',       en: 'Gravelly, mature authority' },
  { id: 'Kore',       gender: 'female', grad: 'linear-gradient(135deg,#ec4899,#8b5cf6)', my: 'ကြည်လင်ခိုင်မာ · ယုံကြည်မှုရှိ',   en: 'Firm, clear, confident' },
  { id: 'Aoede',      gender: 'female', grad: 'linear-gradient(135deg,#14b8a6,#06b6d4)', my: 'သဘာဝကျကျ · ဖော်ရွေသွက်လက်',     en: 'Breezy, friendly, natural' },
  { id: 'Zephyr',     gender: 'female', grad: 'linear-gradient(135deg,#f59e0b,#ec4899)', my: 'တောက်ပရွှင်လန်း · လန်းဆန်း',     en: 'Bright, lively, cheerful' },
  { id: 'Leda',       gender: 'female', grad: 'linear-gradient(135deg,#a855f7,#ec4899)', my: 'နုပျိုသွက်လက် · ခံစားချက်ပါ',     en: 'Youthful, expressive' },
  { id: 'Callirrhoe', gender: 'female', grad: 'linear-gradient(135deg,#0ea5e9,#6366f1)', my: 'အေးဆေးညင်သာ · နားဝင်ချို',       en: 'Easy-going, gentle' },
  { id: 'Autonoe',    gender: 'female', grad: 'linear-gradient(135deg,#f43f5e,#fb7185)', my: 'နွေးထွေးတောက်ပ · ကြည်လင်',       en: 'Bright, warm presence' },
  { id: 'Despina',    gender: 'female', grad: 'linear-gradient(135deg,#10b981,#34d399)', my: 'ညက်ညောနားဝင်ချို · ငြိမ်းချမ်း',   en: 'Smooth, soothing tone' },
  { id: 'Erinome',    gender: 'female', grad: 'linear-gradient(135deg,#2563eb,#06b6d4)', my: 'သတင်းကြေညာသံ · ပြတ်သား',       en: 'Clear, broadcast anchor' },
  { id: 'Sulafat',    gender: 'female', grad: 'linear-gradient(135deg,#8b5cf6,#6366f1)', my: 'ပုံပြောသံ · နွေးထွေးစွဲဆောင်',    en: 'Warm, engaging narrator' },
];

const DEFAULT_DIALOGUE_VOICES = ['Puck', 'Kore', 'Charon', 'Aoede', 'Fenrir', 'Zephyr', 'Orus', 'Sulafat'];
const SPEAKER_COLORS = ['#818cf8', '#f472b6', '#34d399', '#fbbf24', '#38bdf8', '#fb7185'];

const STYLE_PROMPTS = {
  natural: 'Speak naturally, clearly, and expressively at a comfortable conversational pace.',
  storyteller: 'Energetic, charismatic YouTube storyteller with engaging pacing and vivid intonation.',
  news: 'Clear, poised, authoritative broadcast news anchor delivery with crisp articulation.',
  comedy: 'Lively, witty, playful comedic delivery with punchy timing and expressive contrast.',
  calm: 'Warm, calm, soothing, and gentle voice with relaxed, comforting pacing.',
  dramatic: 'Cinematic, suspenseful, emotionally rich dramatic narration with weight and presence.',
};

const TONE_PRESETS = [
  { id: 'natural',  my: 'သဘာဝ',       en: 'Natural',  style: 'Natural, clear conversational delivery' },
  { id: 'excited',  my: 'တက်ကြွစွာ',   en: 'Excited',  style: 'Excited, energetic, enthusiastic delivery' },
  { id: 'calm',     my: 'တည်ငြိမ်စွာ',  en: 'Calm',     style: 'Calm, warm, soothing, steady delivery' },
  { id: 'angry',    my: 'စိတ်ဆိုးမာန်ဆိုး', en: 'Angry', style: 'Angry, intense, firm shouting tone' },
  { id: 'whisper',  my: 'တိုးတိုးလေး',   en: 'Whisper',  style: 'Soft, hushed, secretive whisper' },
  { id: 'comedy',   my: 'ဟာသဆန်ဆန်',   en: 'Comedy',   style: 'Playful, witty, comedic timing' },
  { id: 'sad',      my: 'ဝမ်းနည်းစွာ',  en: 'Sad',      style: 'Emotional, somber, melancholic tone' },
  { id: 'dramatic', my: 'ရုပ်ရှင်ဆန်ဆန်', en: 'Dramatic', style: 'Suspenseful, cinematic, dramatic narration' },
];

// ===== Translations (Burmese Default + English) =====
const I18N = {
  my: {
    navStudio: 'ဖန်တီးရန်',
    navDirector: 'Script ခွဲခြမ်းစိတ်ဖြာ',
    navVoices: 'အသံများ',
    navHistory: 'မှတ်တမ်း',
    navStudioShort: 'ဖန်တီးရန်',
    navDirectorShort: 'Script AI',
    navVoicesShort: 'အသံများ',
    navHistoryShort: 'မှတ်တမ်း',
    apiKeyShort: 'API Key',
    apiConnectedShort: 'ချိတ်ပြီး',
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
    dirTitle: '🎬 AI Script Director (စာသားခွဲခြမ်းစိတ်ဖြာရန်)',
    dirDesc: 'Script ဖိုင်တင်လိုက်ရုံနဲ့ AI က ဇာတ်ကောင်များ၊ အသံများနှင့် စိတ်ခံစားချက် လေယူလေသိမ်း (Tone) များကို အလိုအလျောက် ခွဲခြားသတ်မှတ်ပေးပါမယ်။',
    dirDropTitle: 'Script ဖိုင် (.txt, .md, .srt) ကို ဒီမှာ နှိပ်တင်ပါ သို့မဟုတ် ဆွဲထည့်ပါ',
    dirDropSub: 'မြန်မာ / English ဇာတ်ညွှန်း၊ ပုံပြင်၊ Podcast Script အားလုံး ရပါသည်',
    dirImportBtn: 'Editor ထဲက စာသားကို ယူသုံးမည်',
    dirSampleBtn: 'နမူနာ ဇာတ်လမ်း',
    dirAnalyzeBtn: '✨ AI ဖြင့် ခွဲခြမ်းစိတ်ဖြာမည် (Analyze Script)',
    dirAnalyzing: '✨ AI ခွဲခြမ်းစိတ်ဖြာနေပါသည်...',
    dirCastTitle: 'ဇာတ်ကောင်များ နှင့် အသံသတ်မှတ်ချက် (Cast)',
    dirTimelineTitle: 'စာကြောင်းအလိုက် Speaker နှင့် Tone ချိန်ညှိချက်',
    dirAddLine: '+ စာကြောင်းအသစ်ထည့်ရန်',
    dirGenBtn: '🎙 ခွဲခြမ်းထားသည့်အတိုင်း အသံဖိုင်ထုတ်မည်',
    voiceTitle: '🎙 အသံရွေးချယ်ရန် (18 Gemini Voices)',
    voiceGalleryDesc: 'ကြိုက်နှစ်သက်ရာ အသံကို နားထောင်စမ်းသပ်ပြီး ၁ ချက်နှိပ်ရုံနဲ့ ရွေးချယ်နိုင်ပါတယ်။',
    voicePreviewBtn: '▶ စမ်းရန်',
    filterAll: 'အားလုံး (18)',
    filterMale: 'အမျိုးသား',
    filterFemale: 'အမျိုးသမီး',
    historyTitle: '🕒 ထုတ်ထားပြီးသော အသံဖိုင်များ',
    clearHistoryBtn: 'အားလုံးဖျက်',
    historyEmpty: 'သိမ်းထားသော အသံဖိုင် မရှိသေးပါ။',
    toastKeySaved: 'API Key သိမ်းဆည်းပြီးပါပြီ!',
    toastKeyCleared: 'API Key ဖျက်လိုက်ပါပြီ',
    toastPasteFail: 'Clipboard မှ Paste မလုပ်နိုင်ပါ — Ctrl+V / Cmd+V ဖြင့် ထည့်ပေးပါ',
    toastAiDone: 'AI ဖြင့် စာသားပြုပြင်ပြီးပါပြီ!',
    toastUndoDone: 'မူလစာသားသို့ ပြန်ပြောင်းပြီးပါပြီ',
    toastAnalyzeDone: 'AI ခွဲခြမ်းစိတ်ဖြာပြီးပါပြီ! အသံနှင့် Tone များကို စိတ်ကြိုက်ပြင်ပြီး ထုတ်နိုင်ပါပြီ။',
    toastVoiceSelected: (v) => `${v} အသံကို ရွေးချယ်ပြီးပါပြီ`,
    toastMp3Ready: 'MP3 ဖိုင် Download ဆွဲပြီးပါပြီ!',
    toastSrtReady: 'Subtitle (.srt) Download ဆွဲပြီးပါပြီ!',
    toastChunkUpdated: 'အပိုင်း ပြန်ထုတ်ပြီး ပေါင်းစပ်ပြီးပါပြီ!',
    errNoText: 'အသံပြောင်းလိုသော စာသား အရင်ထည့်ပေးပါ။',
    returningHint: 'Google AI Studio မှ Key Copy ကူးပြီးပြီဆိုရင် Paste ခလုတ်ကို နှိပ်လိုက်ပါ!',
  },
  en: {
    navStudio: 'Studio',
    navDirector: 'Script AI Director',
    navVoices: 'Voices',
    navHistory: 'History',
    navStudioShort: 'Studio',
    navDirectorShort: 'Script AI',
    navVoicesShort: 'Voices',
    navHistoryShort: 'History',
    apiKeyShort: 'API Key',
    apiConnectedShort: 'Connected',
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
    dirTitle: '🎬 AI Script Director',
    dirDesc: 'Upload or paste any script — AI automatically detects characters, assigns ideal voices, and directs line-by-line emotional tones.',
    dirDropTitle: 'Tap to upload or drop a Script File (.txt, .md, .srt)',
    dirDropSub: 'Works with Burmese, English, stories, dramas, and podcasts',
    dirImportBtn: 'Import from Studio Editor',
    dirSampleBtn: 'Sample Story',
    dirAnalyzeBtn: '✨ Analyze Script with AI',
    dirAnalyzing: '✨ Analyzing script...',
    dirCastTitle: 'Cast & Voice Assignment',
    dirTimelineTitle: 'Line-by-Line Speaker & Tone Timeline',
    dirAddLine: '+ Add Line',
    dirGenBtn: '🎙 Generate Full Audio from Timeline',
    voiceTitle: '🎙 Voice Gallery (18 Gemini Voices)',
    voiceGalleryDesc: 'Preview any voice and tap a card to select it for Studio.',
    voicePreviewBtn: '▶ Test',
    filterAll: 'All (18)',
    filterMale: 'Male',
    filterFemale: 'Female',
    historyTitle: '🕒 Saved Audio History',
    clearHistoryBtn: 'Clear All',
    historyEmpty: 'No saved audio yet.',
    toastKeySaved: 'API Key saved!',
    toastKeyCleared: 'API Key cleared',
    toastPasteFail: 'Clipboard blocked — press Ctrl+V / Cmd+V in the box',
    toastAiDone: 'Script updated with AI!',
    toastUndoDone: 'Previous script restored',
    toastAnalyzeDone: 'Script analyzed! Adjust voices/tones or generate now.',
    toastVoiceSelected: (v) => `Selected ${v} voice`,
    toastMp3Ready: 'MP3 downloaded!',
    toastSrtReady: 'Subtitle (.srt) downloaded!',
    toastChunkUpdated: 'Chunk re-generated and re-stitched!',
    errNoText: 'Please enter some text first.',
    returningHint: 'Welcome back! Click the highlighted Paste button to insert your key.',
  },
};

const SAMPLE_TEXTS = {
  my: `မင်္ဂလာပါ! Gemini TTS Studio မှ ကြိုဆိုပါတယ်။

ဒီနေရာမှာ စာလုံးရေ ဘယ်လောက်ပဲ ထည့်ထည့် အလိုအလျောက် အပိုင်းခွဲပြီး ကြည်လင်ပြတ်သားတဲ့ အသံဖိုင် တစ်ဖိုင်တည်းအဖြစ် ပြန်ပေါင်းထုတ်ပေးနိုင်ပါတယ်။ WAV၊ MP3 နဲ့ SRT စာတန်းထိုးတွေပါ ချက်ချင်း Download ဆွဲလို့ရပါပြီ။`,
  en: `Welcome to Gemini TTS Studio!

Paste any script — it automatically splits at natural sentence boundaries, applies Studio Mic Polish, and exports WAV, MP3, and synced SRT subtitles in one click.`,
};

const SAMPLE_DIALOGUES = {
  my: `Host: မင်္ဂလာပါ! ဒီနေ့ Podcast အစီအစဉ်ကနေ ကြိုဆိုပါတယ်။
Guest: မင်္ဂလာပါဗျာ၊ ဒီနေ့ ဘယ်အကြောင်းအရာကို ဆွေးနွေးကြမှာလဲ။
Host: AI အသံနည်းပညာတွေ ဘယ်လောက်တောင် သဘာဝကျလာပြီလဲဆိုတာ ပြောပြပေးချင်ပါတယ်။
Guest: တကယ်ကို အံ့ဩစရာပါပဲ! စကားပြောခန်းတွေကိုပါ တိုက်ရိုက် အသံထုတ်နိုင်နေပြီနော်။`,
  en: `Host: Welcome back to Tech Pulse! Today we have a special demo.
Guest: Thanks for having me! Are we testing live multi-speaker AI voices?
Host: Yes! Each speaker automatically gets their own studio-polished voice.
Guest: And it exports MP3 and SRT subtitles in one click. That is awesome!`,
};

const SAMPLE_DIRECTOR_STORIES = {
  my: `ညသန်းခေါင်အချိန် ရန်ကုန်မြို့ရဲ့ မိုးရွာနေတဲ့ လမ်းမကြီးပေါ်မှာ မောင်မောင်တစ်ယောက် ထီးမပါဘဲ ပြေးလာနေတယ်။

"ဟေ့! မောင်မောင်၊ ဒီလောက်မိုးသည်းနေတာ ဘယ်ကိုပြေးနေတာလဲ!" လို့ သူငယ်ချင်း ကိုကျော်က လမ်းထောင့်ကနေ အော်မေးလိုက်တယ်။

မောင်မောင်က အသက်ကို မနည်းရှူရင်း တိုးတိုးလေး ပြန်ဖြေတယ်။ "ရှူး... တိုးတိုးပြောပါကွာ။ ငါ့ဖုန်းထဲမှာ အရမ်းအရေးကြီးတဲ့ လျှို့ဝှက်ချက်တစ်ခု တွေ့ထားလို့!"

"ဟာ... တကယ်ကြီးလား! ဘာများလဲ၊ မြန်မြန်ပြောစမ်းပါဦး!" လို့ ကိုကျော်က စိတ်လှုပ်ရှားစွာ မေးလိုက်ပါတော့တယ်။`,
  en: `Rain poured heavily across the quiet midnight street as Alex sprinted toward the glowing coffee shop.

"Hey! Alex! Are you crazy running out here without an umbrella?" shouted Maya from the doorway.

Alex caught his breath and leaned in, whispering nervously. "Shh... keep your voice down. I just decoded the final message from the satellite."

Maya's eyes went wide with excitement. "Wait—no way! Tell me everything right now!"`,
};

// ===== App State =====
const state = {
  activeTab: 'studio', // 'studio' | 'director' | 'voices' | 'history'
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
  isAnalyzing: false,
  isGenerating: false,
  abortController: null,
  wentToStudio: false,

  // AI Script Director state
  directorAnalysis: null, // { summary, cast: [{ speaker, voice, role }], lines: [{ speaker, emotion, style, text }] }

  // Active player state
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
  langMy: $('langMy'),
  langEn: $('langEn'),
  historyBadgeDesktop: $('historyBadgeDesktop'),
  historyBadgeMobile: $('historyBadgeMobile'),

  apiNoticeBar: $('apiNoticeBar'),
  apiNoticeConnectBtn: $('apiNoticeConnectBtn'),

  viewStudio: $('viewStudio'),
  viewDirector: $('viewDirector'),
  viewVoices: $('viewVoices'),
  viewHistory: $('viewHistory'),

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

  openVoicesTabBtn: $('openVoicesTabBtn'),
  selectedVoiceLabel: $('selectedVoiceLabel'),
  previewVoiceBtn: $('previewVoiceBtn'),
  stylePresetSelect: $('stylePresetSelect'),

  charCountText: $('charCountText'),
  cancelBtn: $('cancelBtn'),
  resumeBtn: $('resumeBtn'),
  generateBtn: $('generateBtn'),
  generateBtnText: $('generateBtnText'),

  // Director elements
  directorDropzone: $('directorDropzone'),
  directorFileInput: $('directorFileInput'),
  directorFileMeta: $('directorFileMeta'),
  dirImportEditorBtn: $('dirImportEditorBtn'),
  dirSampleStoryBtn: $('dirSampleStoryBtn'),
  directorCharCount: $('directorCharCount'),
  directorScriptInput: $('directorScriptInput'),
  analyzeScriptBtn: $('analyzeScriptBtn'),
  analyzeScriptBtnText: $('analyzeScriptBtnText'),
  directorResultsCard: $('directorResultsCard'),
  directorSummaryBanner: $('directorSummaryBanner'),
  directorCastCount: $('directorCastCount'),
  directorCastGrid: $('directorCastGrid'),
  directorLineCount: $('directorLineCount'),
  directorTimeline: $('directorTimeline'),
  dirAddLineBtn: $('dirAddLineBtn'),
  dirGenerateBtn: $('dirGenerateBtn'),
  dirGenerateBtnText: $('dirGenerateBtnText'),

  // Voices Gallery & History
  voiceGalleryGrid: $('voiceGalleryGrid'),
  historyCount: $('historyCount'),
  clearHistoryBtn: $('clearHistoryBtn'),
  historyList: $('historyList'),

  // Shared Progress, Error & Player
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

  // API Modal
  apiModal: $('apiModal'),
  closeApiModalBtn: $('closeApiModalBtn'),
  doneApiModalBtn: $('doneApiModalBtn'),
  getApiKeyBtn: $('getApiKeyBtn'),
  apiKeyInput: $('apiKeyInput'),
  toggleKeyVisBtn: $('toggleKeyVisBtn'),
  pasteKeyBtn: $('pasteKeyBtn'),
  clearKeyBtn: $('clearKeyBtn'),
  apiHintMsg: $('apiHintMsg'),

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

function getSelectedStylePrompt() {
  const preset = els.stylePresetSelect.value;
  if (preset === 'custom') {
    return els.customStyleInput.value.trim() || STYLE_PROMPTS.natural;
  }
  return STYLE_PROMPTS[preset] || STYLE_PROMPTS.natural;
}

// ===== Navigation Tabs (Desktop Top + Mobile/Tablet Bottom Nav) =====
function switchTab(tabName) {
  state.activeTab = tabName;
  const views = {
    studio: els.viewStudio,
    director: els.viewDirector,
    voices: els.viewVoices,
    history: els.viewHistory,
  };

  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== tabName);
  });

  document.querySelectorAll('.nav-pill[data-tab], .bnav-btn[data-tab]').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (tabName === 'voices') renderVoiceGallery();
  if (tabName === 'history') renderHistory();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== API Modal =====
function openApiModal() {
  els.apiModal.classList.remove('hidden');
  setTimeout(() => els.apiKeyInput.focus(), 40);
}

function closeApiModal() {
  els.apiModal.classList.add('hidden');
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

// ===== Studio Mode & Speaker Mapping =====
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
  const parsed = window.AIFeatures.parseDialogueTurns(els.textInput.value);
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

    chip.append(nameSpan, arrow, select);
    els.speakerMappingList.appendChild(chip);
  }
}

// ===== AI Script Cleaner & Translator =====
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

  state.isAiTransforming = true;
  els.aiMenuBtn.disabled = true;
  els.aiMenuBtnText.textContent = t('aiWorking');

  try {
    const prevText = els.textInput.value;
    const transformed = await window.AIFeatures.transformScript({ apiKey, text, mode });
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

// ===== AI Script Director =====
function updateDirectorCharCount() {
  const len = els.directorScriptInput.value.length;
  els.directorCharCount.textContent = `${len.toLocaleString()} ${t('charsUnit')}`;
}

async function loadDirectorFile(file) {
  if (!file) return;
  const content = await file.text();
  els.directorScriptInput.value = content;
  els.directorFileMeta.textContent = `${file.name} · ${content.length.toLocaleString()} ${t('charsUnit')}`;
  updateDirectorCharCount();
}

function getSpeakerColor(speakerName) {
  if (!state.directorAnalysis || !state.directorAnalysis.cast) return SPEAKER_COLORS[0];
  const idx = state.directorAnalysis.cast.findIndex((c) => c.speaker === speakerName);
  return SPEAKER_COLORS[(idx >= 0 ? idx : 0) % SPEAKER_COLORS.length];
}

async function runAnalyzeScript() {
  showError('');
  const apiKey = requireApiKey();
  if (!apiKey) return;

  const text = els.directorScriptInput.value.trim();
  if (!text) {
    showError(t('errNoText'));
    els.directorScriptInput.focus();
    return;
  }

  if (!window.AIFeatures || typeof window.AIFeatures.analyzeScript !== 'function') {
    showError('AI Script Director module not loaded.');
    return;
  }

  state.isAnalyzing = true;
  els.analyzeScriptBtn.disabled = true;
  els.analyzeScriptBtnText.textContent = t('dirAnalyzing');

  try {
    const result = await window.AIFeatures.analyzeScript({
      apiKey,
      text,
      lang: state.lang,
    });
    state.directorAnalysis = result;
    renderDirectorResults();
    showToast(t('toastAnalyzeDone'));
    els.directorResultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } catch (err) {
    showError(err.message || String(err));
  } finally {
    state.isAnalyzing = false;
    els.analyzeScriptBtn.disabled = false;
    els.analyzeScriptBtnText.textContent = t('dirAnalyzeBtn');
  }
}

function renderDirectorResults() {
  const data = state.directorAnalysis;
  if (!data || !Array.isArray(data.lines)) {
    els.directorResultsCard.classList.add('hidden');
    return;
  }

  els.directorResultsCard.classList.remove('hidden');
  els.directorSummaryBanner.textContent = data.summary || '';
  els.directorSummaryBanner.classList.toggle('hidden', !data.summary);

  // Cast cards
  els.directorCastCount.textContent = String(data.cast.length);
  els.directorCastGrid.innerHTML = '';
  data.cast.forEach((member, idx) => {
    const color = SPEAKER_COLORS[idx % SPEAKER_COLORS.length];
    const card = document.createElement('div');
    card.className = 'cast-card';
    card.style.setProperty('--spk-color', color);

    const top = document.createElement('div');
    top.className = 'cast-card-top';
    top.innerHTML = `
      <span class="cast-name" title="${escapeHtml(member.speaker)}">${escapeHtml(member.speaker)}</span>
      <span class="cast-role">${escapeHtml(member.role || 'Speaker')}</span>
    `;

    const select = document.createElement('select');
    select.className = 'clean-select';
    select.setAttribute('aria-label', `Voice for ${member.speaker}`);
    for (const v of VOICES) {
      const opt = document.createElement('option');
      opt.value = v.id;
      const g = v.gender === 'male' ? (state.lang === 'my' ? 'ကျား' : 'M') : (state.lang === 'my' ? 'မ' : 'F');
      opt.textContent = `${v.id} (${g})`;
      if (member.voice === v.id) opt.selected = true;
      select.appendChild(opt);
    }
    select.addEventListener('change', () => {
      member.voice = select.value;
    });

    card.append(top, select);
    els.directorCastGrid.appendChild(card);
  });

  // Timeline lines
  els.directorLineCount.textContent = String(data.lines.length);
  els.directorTimeline.innerHTML = '';
  data.lines.forEach((line, idx) => {
    const color = getSpeakerColor(line.speaker);
    const card = document.createElement('div');
    card.className = 'line-card';
    card.style.setProperty('--spk-color', color);

    const top = document.createElement('div');
    top.className = 'line-card-top';

    const num = document.createElement('span');
    num.className = 'line-num';
    num.textContent = `#${idx + 1}`;

    const spkSel = document.createElement('select');
    spkSel.className = 'line-speaker-select';
    data.cast.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.speaker;
      opt.textContent = c.speaker;
      if (c.speaker === line.speaker) opt.selected = true;
      spkSel.appendChild(opt);
    });
    spkSel.addEventListener('change', () => {
      line.speaker = spkSel.value;
      card.style.setProperty('--spk-color', getSpeakerColor(line.speaker));
    });

    const emoPill = document.createElement('span');
    emoPill.className = 'line-emotion-pill';
    emoPill.textContent = line.emotion || (state.lang === 'my' ? 'သဘာဝ' : 'Natural');

    const toneSel = document.createElement('select');
    toneSel.className = 'line-tone-select';
    const customOpt = document.createElement('option');
    customOpt.value = '';
    customOpt.textContent = state.lang === 'my' ? 'Tone ပြောင်းရန်...' : 'Quick Tone...';
    toneSel.appendChild(customOpt);
    TONE_PRESETS.forEach((preset) => {
      const opt = document.createElement('option');
      opt.value = preset.id;
      opt.textContent = state.lang === 'my' ? preset.my : preset.en;
      toneSel.appendChild(opt);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'line-delete-btn';
    delBtn.textContent = '×';
    delBtn.setAttribute('aria-label', 'Delete line');
    delBtn.addEventListener('click', () => {
      data.lines.splice(idx, 1);
      renderDirectorResults();
    });

    top.append(num, spkSel, emoPill, toneSel, delBtn);

    const styleInput = document.createElement('input');
    styleInput.type = 'text';
    styleInput.className = 'line-style-input';
    styleInput.value = line.style || '';
    styleInput.placeholder = 'TTS acting direction (English)...';
    styleInput.addEventListener('input', () => {
      line.style = styleInput.value;
    });

    toneSel.addEventListener('change', () => {
      const chosen = TONE_PRESETS.find((p) => p.id === toneSel.value);
      if (chosen) {
        line.emotion = state.lang === 'my' ? chosen.my : chosen.en;
        line.style = chosen.style;
        emoPill.textContent = line.emotion;
        styleInput.value = line.style;
        toneSel.value = '';
      }
    });

    const textArea = document.createElement('textarea');
    textArea.className = 'line-text-input';
    textArea.value = line.text || '';
    textArea.addEventListener('input', () => {
      line.text = textArea.value;
    });

    card.append(top, styleInput, textArea);
    els.directorTimeline.appendChild(card);
  });
}

async function generateFromDirector() {
  const data = state.directorAnalysis;
  if (!data || !data.lines || !data.lines.length) {
    showError(t('errNoText'));
    return;
  }

  const validLines = data.lines
    .map((l) => ({
      speaker: l.speaker,
      text: (l.text || '').trim(),
      style: (l.style || '').trim(),
      emotion: l.emotion || '',
    }))
    .filter((l) => l.text.length > 0);

  if (!validLines.length) {
    showError(t('errNoText'));
    return;
  }

  const voiceMap = {};
  data.cast.forEach((c) => {
    voiceMap[c.speaker] = c.voice;
  });

  const maxChunk = parseInt(els.chunkSizeSelect.value, 10) || 1400;
  const grouped = window.AIFeatures.groupDialogueIntoBatches(validLines, maxChunk);
  const batches = grouped.map((b) => ({
    text: b.text,
    turns: b.turns,
    speakers: b.speakers,
  }));

  const snippet = validLines[0].text.slice(0, 48).replace(/\s+/g, ' ');
  const castLabel = data.cast.map((c) => c.speaker).slice(0, 3).join(', ') || 'AI Director';

  await executeTtsJob({
    mode: 'dialogue',
    batches,
    completedChunks: [],
    sampleRate: 24000,
    numChannels: 1,
    nextIndex: 0,
    voice: castLabel,
    voiceMap,
    defaultVoice: data.cast[0]?.voice || state.selectedVoice,
    style: getSelectedStylePrompt(),
    modelSetting: els.modelSelect.value,
    pauseMs: parseInt(els.pauseMsSelect.value, 10) || 0,
    snippet,
  });
}

// ===== Voices Gallery Rendering =====
function updateSelectedVoiceButton() {
  const v = VOICES.find((item) => item.id === state.selectedVoice) || VOICES[0];
  const gLabel =
    v.gender === 'male'
      ? (state.lang === 'my' ? 'ကျား' : 'M')
      : (state.lang === 'my' ? 'မ' : 'F');
  els.selectedVoiceLabel.textContent = `${v.id} · ${gLabel}`;
}

function renderVoiceGallery() {
  els.voiceGalleryGrid.innerHTML = '';
  const filtered = VOICES.filter((v) =>
    state.genderFilter === 'all' ? true : v.gender === state.genderFilter
  );

  for (const v of filtered) {
    const isSelected = state.selectedVoice === v.id;
    const card = document.createElement('div');
    card.className = `voice-card${isSelected ? ' selected' : ''}`;
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', String(isSelected));
    card.tabIndex = 0;

    const genderLabel =
      v.gender === 'male'
        ? (state.lang === 'my' ? 'ကျား' : 'Male')
        : (state.lang === 'my' ? 'မ' : 'Female');

    card.innerHTML = `
      <div class="voice-card-head">
        <div class="voice-avatar" style="background:${v.grad}">${v.id.slice(0, 2).toUpperCase()}</div>
        <div class="voice-card-info">
          <div class="voice-name-row">
            <span class="voice-name">${v.id}</span>
            <span class="gender-tag ${v.gender}">${genderLabel}</span>
            ${isSelected ? '<span class="voice-check" aria-hidden="true">✓</span>' : ''}
          </div>
        </div>
      </div>
      <div class="voice-desc">${state.lang === 'my' ? v.my : v.en}</div>
      <div class="voice-card-foot">
        <button class="voice-preview-chip" type="button" data-preview="${v.id}">${escapeHtml(t('voicePreviewBtn'))}</button>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-preview]')) return;
      state.selectedVoice = v.id;
      localStorage.setItem('gtts_voice', v.id);
      updateSelectedVoiceButton();
      renderVoiceGallery();
      const fn = t('toastVoiceSelected');
      showToast(typeof fn === 'function' ? fn(v.id) : `${v.id} selected`);
    });

    const previewBtn = card.querySelector('[data-preview]');
    previewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      previewVoiceById(v.id, previewBtn);
    });

    els.voiceGalleryGrid.appendChild(card);
  }
}

// ===== Language & Status UI =====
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

function updateTextStats() {
  const text = els.textInput.value;
  localStorage.setItem('gtts_draft_text', text);
  els.charCountText.textContent = `${text.length.toLocaleString()} ${t('charsUnit')}`;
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
  updateDirectorCharCount();
  if (state.mode === 'dialogue') renderSpeakerMapping();
  if (state.directorAnalysis) renderDirectorResults();
  if (state.activeChunks.length) renderChunksList();
  renderVoiceGallery();
  renderHistory();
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
  els.historyBadgeDesktop.textContent = String(count);
  els.historyBadgeDesktop.classList.toggle('hidden', count === 0);
  els.historyBadgeMobile.textContent = String(count);
  els.historyBadgeMobile.classList.toggle('hidden', count === 0);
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
      <div class="history-item-info">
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
      requestAnimationFrame(() => drawWaveform(0));
      els.audioEl.play().catch(() => {});
      els.playerCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    row.querySelector('[data-action="wav"]').addEventListener('click', () => {
      if (item.wavBlob) triggerDownloadBlob(item.wavBlob, `${item.filenameBase || 'gemini-tts'}.wav`);
    });

    row.querySelector('[data-action="srt"]').addEventListener('click', () => {
      if (item.srtText) {
        triggerDownloadBlob(new Blob([item.srtText], { type: 'text/plain;charset=utf-8' }), `${item.filenameBase || 'gemini-tts'}.srt`);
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

// ===== Per-Chunk Editor =====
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

    row.querySelector('[data-action="play-chunk"]').addEventListener('click', () => {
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

    const regenBtn = row.querySelector('[data-action="regen-chunk"]');
    regenBtn.addEventListener('click', () => regenerateSingleChunk(idx, ta.value, regenBtn));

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
      voiceMap: chunk.voiceMap || { Narrator: chunk.voice },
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

// ===== Shared TTS Job Runner (Used by Studio & AI Script Director) =====
async function executeTtsJob(job) {
  showError('');
  const apiKey = requireApiKey();
  if (!apiKey) return;

  state.pendingJob = job;
  state.isGenerating = true;
  state.abortController = new AbortController();
  const signal = state.abortController.signal;

  els.generateBtn.disabled = true;
  els.dirGenerateBtn.disabled = true;
  els.generateBtnText.textContent = t('generatingBtn');
  els.dirGenerateBtnText.textContent = t('generatingBtn');
  els.cancelBtn.classList.remove('hidden');
  els.resumeBtn.classList.add('hidden');
  els.progressPanel.classList.remove('hidden');

  const startTime = Date.now();
  const timerInterval = setInterval(() => {
    els.progressTimer.textContent = formatTime(Math.floor((Date.now() - startTime) / 1000));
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
          ? (i % 2 === 0 ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts')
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

      if (i < total - 1) await sleep(1400, signal);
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
    showToast(state.lang === 'my' ? 'အသံဖိုင် ထုတ်ပြီးပါပြီ!' : 'Audio generated and ready!');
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
      if (job.nextIndex < job.batches.length) els.resumeBtn.classList.remove('hidden');
    }
  } finally {
    clearInterval(timerInterval);
    state.isGenerating = false;
    state.abortController = null;
    els.generateBtn.disabled = false;
    els.dirGenerateBtn.disabled = false;
    els.generateBtnText.textContent = t('generateBtn');
    els.dirGenerateBtnText.textContent = t('dirGenBtn');
    els.cancelBtn.classList.add('hidden');
  }
}

async function runGeneration(resumeFromPending = false) {
  if (resumeFromPending && state.pendingJob) {
    await executeTtsJob(state.pendingJob);
    return;
  }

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
    batches = grouped.map((b) => ({ text: b.text, turns: b.turns, speakers: b.speakers }));
  } else {
    const chunks = window.AIFeatures.splitTextIntoChunks(text, maxChunk);
    batches = chunks.map((c) => ({ text: c, turns: [{ speaker: 'Narrator', text: c }], speakers: ['Narrator'] }));
  }

  if (!batches.length) {
    showError(t('errNoText'));
    return;
  }

  await executeTtsJob({
    mode: state.mode,
    batches,
    completedChunks: [],
    sampleRate: 24000,
    numChannels: 1,
    nextIndex: 0,
    voice: isDialogue ? (state.detectedSpeakers.slice(0, 3).join(', ') || 'Multi-Speaker') : state.selectedVoice,
    voiceMap: isDialogue ? { ...state.speakerVoiceMap } : { Narrator: state.selectedVoice },
    defaultVoice: state.selectedVoice,
    style,
    modelSetting: els.modelSelect.value,
    pauseMs: parseInt(els.pauseMsSelect.value, 10) || 0,
    snippet: text.slice(0, 48).replace(/\s+/g, ' '),
  });
}

// ===== Quick Voice Preview =====
async function previewVoiceById(voiceId, btnEl) {
  showError('');
  const apiKey = requireApiKey();
  if (!apiKey) return;

  btnEl.disabled = true;
  const origHtml = btnEl.innerHTML;
  btnEl.textContent = '…';

  try {
    const sampleLine =
      state.lang === 'my'
        ? `မင်္ဂလာပါ၊ ကျွန်တော်က ${voiceId} အသံပါ။`
        : `Hello! This is the ${voiceId} voice.`;

    const { bytes, mimeType } = await window.AIFeatures.callGeminiTtsBatch({
      apiKey,
      turns: [{ speaker: 'Narrator', text: sampleLine }],
      voiceMap: { Narrator: voiceId },
      defaultVoice: voiceId,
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
    btnEl.disabled = false;
    btnEl.innerHTML = origHtml;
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
  if (state.apiKey) els.apiKeyInput.value = state.apiKey;
  els.studioPolishToggle.checked = state.studioPolish;

  const savedDraft = localStorage.getItem('gtts_draft_text');
  if (savedDraft) els.textInput.value = savedDraft;

  applyLanguage();
  setMode(state.mode);
  loadHistoryFromDB();

  // Navigation tabs (Desktop + Mobile/Tablet bottom bar)
  document.querySelectorAll('.nav-pill[data-tab], .bnav-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  els.openVoicesTabBtn.addEventListener('click', () => switchTab('voices'));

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

  // API Modal
  els.apiKeyOpenBtn.addEventListener('click', openApiModal);
  els.apiNoticeConnectBtn.addEventListener('click', openApiModal);
  els.closeApiModalBtn.addEventListener('click', closeApiModal);
  els.doneApiModalBtn.addEventListener('click', closeApiModal);
  els.apiModal.addEventListener('click', (e) => {
    if (e.target === els.apiModal) closeApiModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeApiModal();
      closeAiDropdown();
    }
  });

  // Studio mode tabs
  els.modeSingleBtn.addEventListener('click', () => setMode('single'));
  els.modeDialogueBtn.addEventListener('click', () => setMode('dialogue'));
  els.dialogueSampleBtn.addEventListener('click', () => {
    els.textInput.value = SAMPLE_DIALOGUES[state.lang] || SAMPLE_DIALOGUES.my;
    refreshSpeakerMapping();
    updateTextStats();
  });

  // AI Dropdown
  els.aiMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = els.aiMenuDropdown.classList.toggle('hidden');
    els.aiMenuBtn.setAttribute('aria-expanded', String(!isHidden));
  });
  document.addEventListener('click', (e) => {
    if (!els.aiMenuDropdown.contains(e.target) && e.target !== els.aiMenuBtn) closeAiDropdown();
  });
  document.querySelectorAll('.dropdown-item[data-ai-mode]').forEach((btn) => {
    btn.addEventListener('click', () => runAiScriptTool(btn.dataset.aiMode));
  });
  els.aiUndoMenuBtn.addEventListener('click', performUndo);
  els.aiUndoInlineBtn.addEventListener('click', performUndo);

  // Advanced toggle & Studio Polish
  els.toggleAdvancedBtn.addEventListener('click', () => {
    const isHidden = els.advancedPanel.classList.toggle('hidden');
    els.toggleAdvancedBtn.classList.toggle('active-toggle', !isHidden);
    els.toggleAdvancedBtn.setAttribute('aria-expanded', String(!isHidden));
  });
  els.studioPolishToggle.addEventListener('change', () => {
    state.studioPolish = els.studioPolishToggle.checked;
    localStorage.setItem('gtts_studio_polish', String(state.studioPolish));
  });

  // Google AI Studio 1-click flow
  els.getApiKeyBtn.addEventListener('click', () => { state.wentToStudio = true; });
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

  // Studio text input & upload
  els.textInput.addEventListener('input', () => {
    if (state.mode === 'dialogue') refreshSpeakerMapping();
    updateTextStats();
  });
  els.txtFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    els.textInput.value = await file.text();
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

  // AI Script Director interactions
  els.directorDropzone.addEventListener('click', () => els.directorFileInput.click());
  els.directorDropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      els.directorFileInput.click();
    }
  });
  els.directorDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.directorDropzone.classList.add('dragover');
  });
  els.directorDropzone.addEventListener('dragleave', () => {
    els.directorDropzone.classList.remove('dragover');
  });
  els.directorDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    els.directorDropzone.classList.remove('dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) loadDirectorFile(file);
  });
  els.directorFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) loadDirectorFile(file);
    e.target.value = '';
  });
  els.directorScriptInput.addEventListener('input', updateDirectorCharCount);
  els.dirImportEditorBtn.addEventListener('click', () => {
    els.directorScriptInput.value = els.textInput.value;
    updateDirectorCharCount();
  });
  els.dirSampleStoryBtn.addEventListener('click', () => {
    els.directorScriptInput.value = SAMPLE_DIRECTOR_STORIES[state.lang] || SAMPLE_DIRECTOR_STORIES.my;
    updateDirectorCharCount();
  });
  els.analyzeScriptBtn.addEventListener('click', runAnalyzeScript);
  els.dirAddLineBtn.addEventListener('click', () => {
    if (!state.directorAnalysis) return;
    const defaultSpeaker = state.directorAnalysis.cast[0]?.speaker || 'Narrator';
    state.directorAnalysis.lines.push({
      speaker: defaultSpeaker,
      emotion: state.lang === 'my' ? 'သဘာဝ' : 'Natural',
      style: STYLE_PROMPTS.natural,
      text: '',
    });
    renderDirectorResults();
  });
  els.dirGenerateBtn.addEventListener('click', generateFromDirector);

  // Voice gallery filter tabs
  document.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.genderFilter = btn.dataset.gender;
      renderVoiceGallery();
    });
  });

  // Style custom toggle
  els.stylePresetSelect.addEventListener('change', () => {
    els.customStyleWrap.classList.toggle('hidden', els.stylePresetSelect.value !== 'custom');
  });

  // Generate & Preview
  els.generateBtn.addEventListener('click', () => runGeneration(false));
  els.resumeBtn.addEventListener('click', () => runGeneration(true));
  els.cancelBtn.addEventListener('click', () => {
    if (state.abortController) state.abortController.abort();
  });
  els.previewVoiceBtn.addEventListener('click', () => previewVoiceById(state.selectedVoice, els.previewVoiceBtn));

  // Clear All History
  els.clearHistoryBtn.addEventListener('click', async () => {
    try {
      if (window.HistoryDB && typeof window.HistoryDB.clearAll === 'function') {
        await window.HistoryDB.clearAll();
      }
    } catch (e) {
      console.warn('HistoryDB clearAll failed:', e);
    }
    state.history.forEach((h) => { if (h.url) URL.revokeObjectURL(h.url); });
    state.history = [];
    renderHistory();
  });

  // Audio player controls
  els.playPauseBtn.addEventListener('click', () => {
    if (els.audioEl.paused) els.audioEl.play().catch(() => {});
    else els.audioEl.pause();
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
    triggerDownloadBlob(new Blob([state.currentSrtText], { type: 'text/plain;charset=utf-8' }), `${state.currentFilenameBase}.srt`);
    showToast(t('toastSrtReady'));
  });

  window.addEventListener('resize', () => {
    const dur = els.audioEl.duration || 0;
    const cur = els.audioEl.currentTime || 0;
    drawWaveform(dur > 0 ? cur / dur : 0);
  });
}

init();
