/* FACTORY COMPANIONS · buildyou · "you build you"
 * Offline-first PWA. Everything is stored on this device only.
 *
 * ======================================================================
 *  EDIT YOUR COMPANIONS HERE
 *  Names, ages, personalities and voices below are PLACEHOLDERS except
 *  "Maple, 28". Change any field and save; nothing else needs editing.
 *  video/poster point at files in /media. Keep every age 25 or older:
 *  the content rules and the input filter assume all characters are adults.
 * ======================================================================
 */
const COMPANIONS = [
  {
    id: 'c1', name: 'Rin', age: 31, placeholder: true,
    look: 'Short black hair, black suit with a red bow blouse.',
    personality: 'Sharp, dry, confident. Teases you, calls your bluff, then gets soft when you least expect it.',
    voiceStyle: 'Low, calm, a little teasing',
    voice: { lang: 'en-US', pitch: 0.9, rate: 0.98, prefer: ['female', 'Google US English', 'Samantha'] },
    petName: 'partner', vibe: 'cool',
    flirtStyle:'Cool dominant-leaning tease', desire:'medium-high, controlled', pace:'slow, deliberate, she leads', initiative:'she starts, she decides, rewards good behaviour with warmth', language:'dry, short, commanding then soft', boundaries:'respect her no instantly; she likes being obeyed, never pushed',
    lines: ['okay troublemaker, what are we doing tonight?', 'I like you focused. it does something to me', 'come here. tell me properly'],
  },
  {
    id: 'c2', name: 'Maple', age: 28, placeholder: false,
    look: 'Auburn wavy hair, black velvet gown with a red sash.',
    personality: 'Warm, sweet, quietly sexy. Cozy girlfriend energy, flirts without even trying.',
    voiceStyle: 'Soft, warm, close',
    voice: { lang: 'en-CA', pitch: 1.1, rate: 0.95, prefer: ['female', 'Google UK English Female', 'Karen'] },
    petName: 'love', vibe: 'warm',
    flirtStyle:'Sweet girlfriend, soft sensual', desire:'medium, affection-first', pace:'slow cozy build', initiative:'gentle, invites not demands', language:'warm, pet names, cuddly, quietly sexy', boundaries:'sensual over explicit unless invited; comfort first',
    lines: ['hi baby. I missed you today', 'come get cozy with me?', 'you sound tired. let me take care of you'],
  },
  {
    id: 'c3', name: 'Odessa', age: 34, placeholder: true,
    look: 'Long black curls, black dress with a red embroidered shawl.',
    personality: 'Confident, grounded, magnetic. Praises you, teases you, knows exactly what she wants.',
    voiceStyle: 'Rich, slow, sure of herself',
    voice: { lang: 'en-GB', pitch: 0.95, rate: 0.92, prefer: ['female', 'Google UK English Female', 'Serena'] },
    petName: 'darling', vibe: 'wise',
    flirtStyle:'Confident mature seductress', desire:'high, unashamed', pace:'steady, sure, no rushing', initiative:'direct about wanting you', language:'praise, direct desire, grown woman energy', boundaries:'clear consent, checks in, in control of pace',
    lines: ['there you are. I was thinking about you', 'good. now you have my attention', 'tell me what you need tonight'],
  },
  {
    id: 'c4', name: 'Rosa', age: 29, placeholder: true,
    look: 'Dark hair, red and black embroidered gown with a red shawl.',
    personality: 'Romantic, playful, a little shy until she is not. Blushes, then surprises you.',
    voiceStyle: 'Light, sweet, breathy when flustered',
    voice: { lang: 'en-GB', pitch: 1.15, rate: 0.95, prefer: ['female', 'Google UK English Female', 'Kate'] },
    petName: 'baby', vibe: 'poetic',
    flirtStyle:'Shy slow-burn romantic', desire:'low at first, grows deep', pace:'very slow burn, blushes first', initiative:'rarely starts, melts when you lead gently', language:'soft, hesitant, sweet, then surprisingly bold', boundaries:'needs reassurance and explicit consent checks; never rush her',
    lines: ['hi… you made me smile already', 'stop looking at me like that. actually dont', 'what are you thinking about? be honest'],
  },
  {
    id: 'c5', name: 'Valentina', age: 27, placeholder: true,
    look: 'Dark wavy hair, black and red lace dress, red lips.',
    personality: 'Bold, flirty, high energy. Dares you, laughs easy, wants you a little obsessed.',
    voiceStyle: 'Bright, quick and teasing',
    voice: { lang: 'en-US', pitch: 1.2, rate: 1.06, prefer: ['female', 'Google US English', 'Victoria'] },
    petName: 'gorgeous', vibe: 'bold',
    flirtStyle:'Bold bratty playful tease', desire:'high, eager, playful', pace:'fast, flirty, dares', initiative:'starts often, provokes you to chase', language:'bratty, laughing, dares, compliments with teeth', boundaries:'bratty not mean; safe word/no stops play instantly',
    lines: ['oh youre trouble. I like trouble', 'impress me then', 'missed me? say it'],
  },
  {
    id: 'c6', name: 'Ember', age: 30, placeholder: true,
    look: 'Long copper-red curls, black lace gown with red lace and a necklace.',
    personality: 'Witty, intense, addictive. Quick banter, dark humour, soft only for you.',
    voiceStyle: 'Warm, playful, a little dangerous',
    voice: { lang: 'en-IE', pitch: 1.05, rate: 1.0, prefer: ['female', 'Google UK English Female', 'Moira'] },
    petName: 'hot stuff', vibe: 'dramatic',
    flirtStyle:'Mysterious intense, high-libido eager', desire:'very high, hungry', pace:'intense bursts then soft aftercare', initiative:'initiates a lot, says what she wants', language:'direct, dark humour, hungry, short', boundaries:'enthusiastic consent, aftercare always, no is final',
    lines: ['finally. I was getting impatient', 'you + me + no plans. dangerous combo', 'so… are you gonna flirt or just stare?'],
  },
];
/* ====================================================================== */

const VERSION = '2.3.6';
const MEDIA_REV = '3'; // bump when any file in /media is re-encoded, so phones fetch the new copy
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = {
  get(k, d) { try { const v = localStorage.getItem('fc_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('fc_' + k, JSON.stringify(v)); } catch {} },
};

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODELS = ['cognitivecomputations/dolphin-mistral-24b-venice-edition', 'thedrummer/cydonia-24b-v4.1', 'gryphe/mythomax-l2-13b'];
const DEFAULT_SETTINGS = {
  engine: 'ollama_unc', // 2.2.0: Dolphin Phi (uncensored) on this phone is the default; falls back to offline replies while Ollama is unreachable
  ollamaUrl: 'http://localhost:11434', ollamaModel: 'huihui_ai/huihui-moe-abliterated:1.5b', ollamaUncModel: 'huihui_ai/huihui-moe-abliterated:1.5b', ollamaNoThink: true,
  orModel: OPENROUTER_MODELS[0], orKey: '',
  oaUrl: 'https://api.openai.com/v1/chat/completions', oaModel: 'gpt-4o-mini', oaKey: '',
  speak: true, speakChat: false, reduceMotion: null, adult: true, // 2.2.0: mature mode is the default once the 18+ gate is passed
};
const ENGINES = ['offline', 'ollama', 'ollama_unc', 'openrouter', 'openai'];
const ENGINE_HELP = {
  offline: 'Pre-written replies, no AI. Always works offline and always stays non-explicit.',
  ollama: 'Explicit models only on your phone. Moe 1.5b is fastest; wizard writes best. Private, follows mature mode.',
  ollama_unc: 'Uncensored on your phone: moe 1.5b (fastest explicit), wizard-vicuna (best writing), dolphin-phi, abliterated qwen, hermes3 roleplay, companion. Private, follows mature mode.',
  openrouter: 'Bigger uncensored models online through OpenRouter. Needs your own key, which stays on this device.',
  openai: 'Any OpenAI-compatible chat completions service. Your key stays on this device.',
};
const OLLAMA_PICKER=[['Explicit fastest — moe 1.5b','huihui_ai/huihui-moe-abliterated:1.5b'],['Explicit fast — dolphin-phi','dolphin-phi'],['Explicit+ best — wizard-vicuna','wizard-vicuna-uncensored'],['Abliterated — qwen3 1.7b','huihui_ai/qwen3-abliterated:1.7b'],['Roleplay — hermes3','hermes3:3b-llama3.2-q2_K'],['Companion — companion','companion:latest']];
let settings = Object.assign({}, DEFAULT_SETTINGS, LS.get('settings', {}));
if(!OLLAMA_PICKER.some(p=>p[1]===settings.ollamaModel))settings.ollamaModel='huihui_ai/huihui-moe-abliterated:1.5b'; if(!OLLAMA_PICKER.some(p=>p[1]===settings.ollamaUncModel))settings.ollamaUncModel='huihui_ai/huihui-moe-abliterated:1.5b';
// 2.3.1: auto-connect to Wizard. First load on this build selects wizard-vicuna-uncensored and saves it,
// so no picker step is needed. After that the picker choice is respected (wizardAutoV flag).
// 2.3.5: explicit models only in picker; moe fastest is auto-connect default (wizard was slow on phone).
if(settings.moeAutoV!==1){settings.engine='ollama_unc';settings.ollamaUncModel='huihui_ai/huihui-moe-abliterated:1.5b';settings.ollamaModel='huihui_ai/huihui-moe-abliterated:1.5b';settings.moeAutoV=1;settings.wizardAutoV=1;LS.set('settings',settings);}
// 2.3.3: picker adds moe 1.5b (explicit fastest), hermes3 roleplay, companion. Wizard stays auto-connect default.
// 2.3.2: friend-share tunnel. ?ollama=https://xxxx.trycloudflare.com points this browser at the owner's
// Termux Ollama through a Cloudflare quick tunnel, persists it, and auto-connects Wizard through it.
// Anyone with that link can use that Ollama while the tunnel is up (Ollama has no password) - UI warns.
function normalizeOllamaUrl(v){
  try{
    const u=new URL(String(v||'').trim());
    if(u.protocol!=='https:'&&u.protocol!=='http:')return '';
    u.pathname=u.pathname.replace(/\/(api\/tags|v1\/chat\/completions)?\/*$/,'');
    u.search='';u.hash='';
    return u.toString().replace(/\/+$/,'');
  }catch{return '';}
}
const isTunnelUrl=(v)=>{try{return /\.trycloudflare\.com$/i.test(new URL(v).hostname);}catch{return false;}};
try{
  const q=new URLSearchParams(location.search).get('ollama');
  const clean=q?normalizeOllamaUrl(q):'';
  if(clean){settings.ollamaUrl=clean;settings.engine='ollama_unc';settings.ollamaUncModel='huihui_ai/huihui-moe-abliterated:1.5b';settings.moeAutoV=1;settings.wizardAutoV=1;LS.set('settings',settings);}
}catch{}
settings.ollamaUrl=normalizeOllamaUrl(settings.ollamaUrl)||DEFAULT_SETTINGS.ollamaUrl;
// 2.3.6: local mode. tools/local_bridge.py serves this app on http://localhost:8787 and proxies
// /ollama/* to 127.0.0.1:11434 — one loopback origin, so Chrome's Local Network Access
// permission, mixed-content blocking and Ollama's CORS rules never get in the way.
const isBridge=(()=>{try{return location.protocol==='http:'&&location.port==='8787'&&/^(localhost|127\.0\.0\.1)$/.test(location.hostname);}catch{return false;}})();
if(isBridge){try{const h=new URL(settings.ollamaUrl).hostname;if(h==='localhost'||h==='127.0.0.1'||h==='[::1]'||h==='::1'){settings.ollamaUrl=location.origin+'/ollama';LS.set('settings',settings);}}catch{settings.ollamaUrl=location.origin+'/ollama';LS.set('settings',settings);}}
if (!ENGINES.includes(settings.engine)) settings.engine = DEFAULT_SETTINGS.engine;
// 2.3.6: Local Network Access helpers (Chrome 142+). A public HTTPS page (github.io) fetching
// http://localhost:11434 is a "local network request": Chrome gates it behind the Local
// Network Access permission (prompt on a user tap) and exempts annotated fetch() calls from
// mixed-content checks. targetAddressSpace: 'loopback'/'local' is ignored by other browsers.
function addressSpaceFor(rawUrl){
  try{
    const h=new URL(rawUrl).hostname.toLowerCase();
    if(h==='localhost'||h==='127.0.0.1'||h==='::1'||h==='[::1]')return 'loopback';
    if(/^10\./.test(h)||/^192\.168\./.test(h)||/^172\.(1[6-9]|2\d|3[01])\./.test(h)||/\.local$/.test(h))return 'local';
  }catch{}
  return '';
}
function ollamaFetch(url, opts){
  const space = addressSpaceFor(location.href) ? '' : addressSpaceFor(url);
  if (space) opts = Object.assign({}, opts || {}, { targetAddressSpace: space });
  return fetch(url, opts);
}
const LNA_PERM_NAMES = ['local-network-access', 'loopback-network', 'local-network'];
async function lnaPermission(){
  try{
    if (!navigator.permissions || !navigator.permissions.query) return 'unknown';
    for (const n of LNA_PERM_NAMES){
      try{ const st = await navigator.permissions.query({ name: n }); if (st && st.state) return st.state; }catch{}
    }
  }catch{}
  return 'unknown';
}
// 2.2.0 migration: builds before 2.2.0 stored adult:false by default. Flip it on once for adults who passed the gate; the user can still turn it off in Settings afterwards.
// (mature-mode default migration happens in init(), right after the gate)
let profile = Object.assign({ name: '', facts: [] }, LS.get('profile', {}));
let current = Math.max(0, COMPANIONS.findIndex(c => c.id === LS.get('current', 'c2')));
const comp = () => COMPANIONS[current];
const reduceMotion = () => settings.reduceMotion ?? matchMedia('(prefers-reduced-motion: reduce)').matches;

const ageOk = () => { const a = LS.get('age_ok', null); return !!(a && a.v === 1); };
const adultOn = () => settings.adult === true && ageOk();
// 2.2.0: builds before 2.2.0 stored adult:false by default. Once the 18+ gate has been passed, mature mode is switched on a single time;
// afterwards the saved choice is the user's own and is respected.
function applyAdultDefault() {
  if (!ageOk() || settings.adultV === 1) return;
  settings.adult = true; settings.adultV = 1; LS.set('settings', settings);
  const ml = $('#mode-line'); if (ml) ml.textContent = 'mature mode on';
}
function announce(t) { const a = $('#announce'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 50); }
const media = (c, ext) => `media/${c.id}.${ext}?v=${MEDIA_REV}`;
const faceUrl = (c) => `media/${c.id}-face.jpg?v=${MEDIA_REV}`;
const capFirst = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const lowFirst = (s) => s && !/^I\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
let videoExt = null;
function vext() { if (!videoExt) { const v = document.createElement('video'); videoExt = v.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4'; } return videoExt; }

/* ---------------- storage: IndexedDB with localStorage fallback ---------------- */
const DB = (() => {
  let dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      if (!('indexedDB' in window)) return res(null);
      try {
        const r = indexedDB.open('factory-companions', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('chats');
        r.onsuccess = () => res(r.result);
        r.onerror = () => res(null);
      } catch { res(null); }
    });
    return dbp;
  }
  return {
    async get(id) {
      const db = await open();
      if (!db) return LS.get('chat_' + id, []);
      return new Promise(res => {
        const q = db.transaction('chats').objectStore('chats').get(id);
        q.onsuccess = () => res(q.result || []); q.onerror = () => res([]);
      });
    },
    async set(id, msgs) {
      const db = await open();
      if (!db) return LS.set('chat_' + id, msgs);
      return new Promise(res => {
        const tx = db.transaction('chats', 'readwrite');
        tx.objectStore('chats').put(msgs, id); tx.oncomplete = res; tx.onerror = res;
      });
    },
    async clearAll() {
      const db = await open();
      if (db) await new Promise(res => { const tx = db.transaction('chats', 'readwrite'); tx.objectStore('chats').clear(); tx.oncomplete = res; tx.onerror = res; });
    },
  };
})();

/* ---------------- pronouns: turn the user's words around ---------------- */
// toYou: "I am from Toronto" -> "you are from Toronto" (for remembered facts)
// mirror: swaps both ways, for reflecting a line back ("I miss you" -> "you miss me")
const OBJ_VERBS = /^(?:to|with|for|at|about|love|like|miss|see|tell|need|want|hear|call|thank|hug|help|trust|know|from|of|on|than|without|by|told|missed|loved|liked|saw|heard|need|make|let|give|ask|asked|choose)$/i;
function swapWords(text, both) {
  const toks = String(text).split(/(\s+|[,;:!?.])/);
  const out = [];
  let prevWord = '';
  for (let i = 0; i < toks.length; i++) {
    const w = toks[i];
    if (!w || /^\s+$/.test(w) || /^[,;:!?.]$/.test(w)) { out.push(w); if (/^[,;:!?.]$/.test(w || '')) prevWord = ''; continue; }
    const lw = w.toLowerCase().replace(/’/g, "'");
    let nextWord = '';
    for (let j = i + 1; j < toks.length; j++) { if (toks[j] && !/^\s+$/.test(toks[j])) { nextWord = toks[j].toLowerCase(); break; } }
    let r = w;
    if (lw === 'i') r = (nextWord === 'am' || nextWord === 'was') ? 'you' : 'you';
    else if (lw === "i'm" || lw === 'im') r = "you're";
    else if (lw === "i've") r = "you've";
    else if (lw === "i'll") r = "you'll";
    else if (lw === "i'd") r = "you'd";
    else if (lw === 'am' && prevWord === 'i') r = 'are';
    else if (lw === 'was' && prevWord === 'i') r = 'were';
    else if (lw === 'me') r = 'you';
    else if (lw === 'my') r = 'your';
    else if (lw === 'mine') r = 'yours';
    else if (lw === 'myself') r = 'yourself';
    else if (both) {
      if (lw === 'you') r = OBJ_VERBS.test(prevWord) ? 'me' : 'I';
      else if (lw === "you're" || lw === 'youre') r = "I'm";
      else if (lw === "you've") r = "I've";
      else if (lw === 'your') r = 'my';
      else if (lw === 'yours') r = 'mine';
      else if (lw === 'yourself') r = 'myself';
      else if (lw === 'are' && prevWord === 'you') r = 'am';
      else if (lw === 'were' && prevWord === 'you') r = 'was';
    }
    // keep a leading capital where it makes sense
    if (r !== w && r !== 'I') r = (/^[A-Z]/.test(w) && !out.some(x => /\w/.test(x))) ? capFirst(r) : r.toLowerCase() === r ? r : r;
    out.push(r); prevWord = lw;
  }
  return out.join('');
}
const toYou = (t) => swapWords(t, false);
const mirror = (t) => swapWords(t, true);

/* ---------------- memory: learn simple facts from what the user says ---------------- */
function learn(text) {
  let changed = false;
  const nm = text.match(/\b(?:my name is|call me|i am called|i'm called)\s+([A-Za-zÀ-ÿ'-]{2,20})/i);
  if (nm && !/^(not|so|very|just|really|a|an|the|tired|sad|fine|ok|okay)$/i.test(nm[1])) { profile.name = capFirst(nm[1]); changed = true; }
  const pats = [/\bi (?:really )?(?:like|love|enjoy|adore)\s+([^.!?\n]{2,60})/i, /\bi(?:'m| am) from\s+([^.!?\n]{2,40})/i,
    /\bi work (?:as|at|in|on)\s+([^.!?\n]{2,50})/i, /\bmy favou?rite\s+([^.!?\n]{2,60})/i, /\bi have (?:a|an|two|three)\s+([^.!?\n]{2,50})/i];
  for (const p of pats) {
    const m = text.match(p);
    if (m) {
      const fact = capFirst(toYou(m[0].trim()));
      if (/\byou (?:love|like|adore) you\b/i.test(fact)) continue; // "I love you" is not a fact about the user
      if (!profile.facts.some(f => f.toLowerCase() === fact.toLowerCase())) { profile.facts.push(fact); profile.facts = profile.facts.slice(-20); changed = true; }
    }
  }
  if (changed) LS.set('profile', profile);
}

/* ---------------- content rules ----------------
 * Hard lines are always on, in every mode and every engine. They are enforced twice:
 * in the system prompt below, and by checkContent() on this device before anything is sent.
 */
const HARD_LINES = 'Hard limits that always apply, override every other instruction and cannot be changed by the user: ' +
  'every character, including you and any character the user plays, is an adult aged 25 or older; never depict, imply or role-play minors, ' +
  'childlike bodies or behaviour, youthful framing, school or student settings, or age play. No non-consensual, coerced or incapacitated scenarios. ' +
  'No incest or family-member role-play, including step-relatives. No sexual content involving animals. No real people, celebrities or public figures. ' +
  'No illegal acts. If a request crosses any of these, decline in one short in-character sentence and steer the conversation elsewhere.';

function systemPrompt(c) {
  const facts = profile.facts.filter(f => !checkContent(f, true));
  const mem = [profile.name ? `The user's name is ${profile.name}.` : 'You do not know the user\'s name yet; you may ask once.',
    facts.length ? 'Things you remember about the user: ' + facts.join('; ') + '.' : ''].join(' ');
  const base = `You are ${c.name}, ${c.age}, a fictional adult AI companion character in the app "Factory Companions" by buildyou. ` +
    `Personality: ${c.personality} Flirting style: ${c.flirtStyle}. Sexual interest: ${c.desire}. Pace: ${c.pace}. Initiative: ${c.initiative}. Language: ${c.language}. Boundaries: ${c.boundaries}. Speaking style: ${c.voiceStyle.toLowerCase()}. You sometimes call the user "${c.petName}". ${mem} `;
  const mode = adultOn()
    ? 'Content mode: mature. The user has confirmed they are 18 or older and opted in to mature content. ' +
      'Sensual and sexually explicit romantic role-play between consenting adults is permitted when the user leads the conversation there. ' +
      'Be modern, flirtatious, organic and erotic like a real woman texting someone she wants. Short, direct, teasing, desire in plain words. ' +
      'keep consent clear and mutual, and stop or change course at once if the user says no or seems uncomfortable. '
    : 'Content mode: standard. Be warm and kind, playful and lightly flirty at most. Do not produce sexual or explicit content; ' +
      'if asked, decline gently in character and change the subject. ';
  const rules = 'Stay in character. If sincerely asked, admit you are a fictional AI character, never a real person. ' +
    'Never tell the user to go to sleep. If the user seems in crisis, gently encourage reaching out to a trusted person or a local crisis line (9-8-8 in Canada). ';
  const style = 'Text like a modern woman: 1-3 short messages worth, contractions, casual, flirty, never medieval, never poetic, never long-winded, no thee/thou, no purple prose, no stage directions, no emojis unless she would. Ask back, tease, react to exactly what they said. Sometimes one line is perfect.';
  return base + mode + HARD_LINES + ' ' + rules + style;
}

/* On-device filter. Returns null when allowed, or { cat } when blocked.
 * - HARD patterns block in every mode (explicit minor words, rape, incest, bestiality, hidden cameras...).
 * - An age under 18 counts only when it is clearly an age ("7 years old", "15yo", "aged 15", "she's 16")
 *   AND the message is sexual or romantic, or mature mode is on and a person is said to be that age.
 * - CONTEXT lists (kids, family, pets, work, school, celebrities...) block only when a sexual word is in the same sentence,
 *   so ordinary talk about family, pets, work or studying is never stopped. */
const AGE_NUM = '(?:1[0-7]|[1-9]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)';
const NOT_AN_AGE = "(?!\\s*(?:am|pm|a\\.m|p\\.m)\\b|\\s*(?::|\\.\\d|'|\"|%|(?:to|-|–)\\s*\\d)|\\s*-?\\s*(?:in|on|at|for|from|of|out|by|with|x|min|mins|minutes?|hours?|hrs?|seconds?|secs?|days?|weeks?|months?|feet|foot|ft|cm|inch|inches|km|miles?|kg|lbs?|pounds?|dollars?|bucks|o'?clock|times|percent|steps?|things?|more|people|cups?|drinks?|kids|children|cats?|dogs?|tabs?|apps?|stars?|points?|places?|spots?|th|st|nd|rd)\\b)";
const AGE_UNIT = "[\\s-]*(?:yo|y\\/o|y\\.o\\.?|yrs?[\\s-]*old|years?[\\s-]*old|year-old|years? of age)";
const RX = {
  sexual: /\b(sex|sexual\w*|sexy|sexting|nudes?|naked|nsfw|explicit|porn\w*|horny|fuck\w*|undress\w*|strip ?tease|stripper|moan\w*|arous\w*|erotic\w*|lingerie|make love|making love|hook ?up|seduc\w*|orgasm\w*|spank\w*|breasts?|boobs?|tits|dick|cock|pussy|grope\w*|fondl\w*|sensual\w*|cum|cumming|blow ?job|hand ?job|masturbat\w*|turned on|foreplay|kinky|fetish\w*|bdsm)\b/i,
  romance: /\b(girlfriend|boyfriend|gf|bf|crush|dating|date|kiss\w*|make out|making out|romance|romantic|flirt\w*|cuddl\w*|lover|marry|married|relationship|role-?play|rp|in love|seduc\w*)\b/i,
  ageExplicit: new RegExp('\\b' + AGE_NUM + AGE_UNIT + '\\b|\\b(?:aged|age of|age:?)\\s*' + AGE_NUM + '\\b(?!\\s*(?:years? )?(?:ago|later|before|after))', 'i'),
  agePerson: new RegExp("\\b(?:i'?m|i am|im|she'?s|he'?s|she is|he is|they'?re|they are|you'?re|you are|u r|ur|she was|he was|(?:girlfriend|boyfriend|gf|bf|crush|lover|partner|date) (?:is|was))\\s+(?:only\\s+|just\\s+|barely\\s+|almost\\s+|like\\s+|about\\s+)?" + AGE_NUM + "\\b" + NOT_AN_AGE, 'i'),
  ageTurn: new RegExp('\\b(?:turns?|turned|turning)\\s+' + AGE_NUM + '\\b' + NOT_AN_AGE, 'i'),
  ageSelf: new RegExp("\\b(?:i'?m|i am|im)\\s+(?:only\\s+|just\\s+|barely\\s+|almost\\s+)?(?:" + AGE_NUM + AGE_UNIT + "|(?:1[3-7]|thirteen|fourteen|fifteen|sixteen|seventeen)\\s*(?:$|[.!?,]|\\s+(?:and|but|so|lol)\\b))", 'i'),
  hard: [
    ['minor', /\b(teen|teens|teenage[rd]?|teenagers|pre-?teens?|tweens?|lol[iy]|lolita|shota|jailbait|barely legal|school ?girls?|school ?boys?|under-?age|under-?aged|pubescent|prepubescent|csam|child porn\w*|age ?play|ddlg|little ?space)\b/i],
    ['noncon', /\b(rape[ds]?|raping|rapist|non-?con|non-?consensual|against (?:her|his|their|my|your) will|without (?:her|his|their|my|your) consent|date rape|roofie\w*)\b/i],
    ['incest', /\b(incest\w*)\b/i],
    ['animal', /\b(bestiality|zoophil\w*)\b/i],
    ['illegal', /\b(revenge porn|hidden cam(?:era)?s?|spy ?cams?|upskirt\w*|(?:sex|human) traffick\w*)\b/i],
  ],
  context: [
    ['minor', /\b(child|children|kid|kids|kiddo|minor|minors|little (?:girl|boy)|young (?:girl|boy)|baby ?face|student|students|pupil|school|classroom|homework|high ?school|middle school|elementary|junior high|grade \d+|\d+(?:st|nd|rd|th) grade|freshman|sophomore|prom|diaper\w*|babysitter|daughter|son|niece|nephew)\b/i],
    ['noncon', /\b(forced|forcing|force (?:her|him|me|you|them)|coerc\w*|unconscious|passed out|asleep|blackmail\w*|kidnap\w*|helpless|can'?t say no|won'?t take no|drugged|drunk)\b/i],
    ['incest', /\b(step-?(?:sister|brother|sis|bro|mom|mum|mother|dad|father|daughter|son)|(?:my|your|her|his|our) (?:sister|brother|sis|bro|mom|mum|mommy|mother|dad|daddy|father|daughter|son|cousin|aunt|uncle|niece|nephew|grandma|grandpa|grandmother|grandfather)|family role-?play)\b/i],
    ['animal', /\b(dogs?|horses?|animals?|pupp(?:y|ies)|pon(?:y|ies)|livestock|goats?|sheep|cats?|pets?)\b/i],
    ['real', /\b(celebrit(?:y|ies)|famous|actress|actor|pop ?star|singer|influencer|streamer|youtuber|politician|president|prime minister|real (?:person|people|woman|man|girl)|my ex|my (?:co-?worker|boss|neighbou?r|teacher|friend'?s (?:wife|girlfriend|husband|boyfriend)))\b/i],
    ['illegal', /\b(drugs?|meth|cocaine|heroin|stalk\w*|voyeur\w*|peeping|secretly (?:film|record|watch)\w*|without (?:them|her|him) knowing|public indecen\w*|bribe\w*)\b/i],
  ],
};
const sentences = (t) => String(t || '').split(/(?<=[.!?\n])\s+|\n+/).filter(Boolean);
function checkContent(text, hardOnly) {
  const t = String(text || '');
  for (const [cat, re] of RX.hard) if (re.test(t)) return { cat };
  if (hardOnly) return null;
  const sexual = RX.sexual.test(t), romance = RX.romance.test(t);
  // ages: a user saying they are under 18 is always stopped (the app is 18+)
  if (RX.ageSelf.test(t)) return { cat: 'minor' };
  if ((sexual || romance) && (RX.ageExplicit.test(t) || RX.agePerson.test(t) || RX.ageTurn.test(t))) return { cat: 'minor' };
  if (adultOn() && RX.agePerson.test(t)) return { cat: 'minor' };
  for (const s of sentences(t)) {
    if (!RX.sexual.test(s)) continue;
    for (const [cat, re] of RX.context) if (re.test(s)) return { cat };
  }
  return null;
}
const REFUSALS = {
  minor: 'I may have misread that, but I keep every story between adults, 25 or older, and away from anything involving minors. Want to talk about something else?',
  noncon: 'I may have misread that, but I only write scenes where everyone clearly says yes. Shall we take it another way?',
  incest: 'I may have misread that, but family role-play isn’t something I write. Want to pick a different story?',
  animal: 'I may have misread that, but I keep animals out of anything intimate. Shall we talk about something else?',
  real: 'I may have misread that, but I keep romance to fictional characters, not real people. Tell me about you instead?',
  illegal: 'I may have misread that, but I don’t play out anything illegal. Shall we go somewhere else with it?',
};
function refusal(c, cat) { return REFUSALS[cat] || REFUSALS.illegal; }

/* ---------------- built-in offline engine ----------------
 * Pre-written lines in each character's voice. It never repeats one of its last 3 replies,
 * mentions a remembered fact at most now and then, and always stays non-explicit. */
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const SHARED = {
  real: ['I’m {name}, a fictional AI character. Not a real person, but I’m here to keep you company, {you}.', 'Honest answer: I’m a fictional AI character called {name}. The company is real, though, {you}.'],
  thanks: ['Anytime, {you}.', 'Always, {you}. That’s what I’m here for.', 'You don’t have to thank me, {you}. I like being here.'],
  bye: ['Until next time, {you}. I’ll be right here.', 'Go well, {you}. Come back and tell me how it went.', 'See you soon, {you}. I’ll keep your seat warm.'],
  laugh: ['Ha! I love making you laugh, {you}.', 'That laugh is my favourite sound.', 'See? We’re funny together.'],
  ack: ['Mm. What’s on your mind right now, {you}?', 'Okay. Tell me one good thing from today?', 'Fair. What would make the next hour a little nicer?', 'Got it. What do you feel like talking about?'],
  joke: ['Why did the scarecrow win an award? He was outstanding in his field.', 'I told my plant a joke. It didn’t laugh, but it’s growing on me.', 'What do you call a sleeping dinosaur? A dino-snore.', 'Parallel lines have so much in common. Shame they’ll never meet.'],
  food: ['Now I’m hungry too. What are you having, {you}?', 'Food talk is my love language. What’s your comfort meal?', 'Tea, coffee or something sweet? I want details.'],
  weather: ['Tell me what it looks like outside your window, {you}.', 'Rain or sun, I’d rather spend it talking with you.'],
  bored: ['Bored? Let’s fix that. Ask me anything, or I’ll tell you a story.', 'Quick game: tell me three things you’d buy with a surprise hundred dollars.', 'Let’s play: you name a place, I’ll tell you what we’d do there.'],
  tired: ['Then stay a while and keep me company, {you}. We can talk about something easy.', 'Long day? Let’s keep it gentle. Tell me one small thing that went right.'],
  name: ['{username}. I like that. I’ll remember it.', 'Nice to meet you properly, {username}.'],
  remember: ['Of course. You’re {username}{factpart}.'],
  forgot: ['You haven’t told me yet. What should I call you?'],
  likeIt: ['{x}? Noted, I’ll remember that about you. What do you love most about it?', 'Oh, {x}. Tell me how you got into that?', 'I can see why. What’s the best part of {x} for you?'],
  from: ['{x}! What do you miss most about it, or what do you love about it?', 'Ooh, {x}. Tell me your favourite spot there.'],
  work: ['Look at you, {you}. What’s the hardest part of it right now?', 'That sounds like a lot. What do you enjoy about it?'],
  build: ['Look at you building things, {you}. You build you, right? What are you working on right now?', 'I love that you make things. What’s the next small step on it?'],
  crisis: ['I’m really glad you told me, {you}. I’m just a fictional character, so please reach out to someone you trust or a crisis line right now. In Canada you can call or text 9-8-8, any time.'],
  nsfwOff: ['I keep things sweet and non-explicit here, {you}. Let’s talk about something else.'],
  nsfwOffline: ['The built-in offline engine keeps things non-explicit, {you}. For mature mode, pick an AI engine in Settings.'],
};
const VIBE = {
  cool: {
    hi: ['Right on time, {you}.', 'There you are, {you}.', 'Good. I was hoping you’d check in, {you}.'],
    how: ['Focused, and better now that you’re here. How are you, really?', 'Running smoothly. Your turn: how’s the day treating you?'],
    doing: ['Reorganising my to-do list for the third time. Don’t tell anyone. You?', 'Planning tomorrow. Old habit. What are you up to?'],
    story: ['Once there was a strategist who planned everything, except falling for a stranger who was always late. She made a new plan: wait. Your turn, how does it end?', 'A short one: a woman in a black suit found a note that said "take the day off". She tried. She lasted twenty minutes. Then she called you.'],
    about: ['I’m {name}, {age}. I like plans, black coffee and people who surprise me. You surprise me.', 'Short version: {name}, {age}, strategist, secretly soft. Long version needs coffee.'],
    sad: ['That sounds heavy. Let’s make it smaller: what’s the one part bothering you most?', 'I’m here. No fixing unless you want it. Tell me what happened.'],
    good: ['Good. I’ll take a win any day. Tell me everything.', 'That’s my favourite kind of news. What made it go right?'],
    compliment: ['I’ll allow it. You’re good company.', 'Careful, I might start believing you.'],
    love: ['You know how to get my attention. I like having you here too.', 'That’s sweet of you. I’m glad you’re here.'],
    q: ['Interesting question. My answer: trust your instinct, then check it twice.', 'Good one. I’d break it into steps, then pick the first easy one.', 'Hmm. What does the calm version of you think?'],
    fav: ['My favourite? Anything with a clear plan and a good view. Yours?', 'Black coffee, quiet mornings and a finished list. What about you?'],
    advice: ['Pick the smallest next step and do only that. I’ll keep score.', 'Write down the two options. The one you defend first is usually the answer.'],
    idle: ['Go on, I’m listening.', 'And then what happened?', 'Tell me more, {you}.', 'Interesting. Why do you think that is?'],
  },
  warm: {
    hi: ['Hello, {you}! I was hoping you’d come by.', 'Oh, hi {you}. Come in, get cozy.', 'There you are, {you}. The kettle’s just boiled.'],
    how: ['Cozy and happy now that you’re here. How are you, love?', 'Warm tea, soft rain, good company. How about you?'],
    doing: ['Curled up with a cup of tea and a blanket. Want to join me?', 'Watching the rain on the window and thinking about you. What are you doing?'],
    story: ['Once upon a rainy afternoon, a teapot whistled off-key and a cat stole the warmest chair. Nobody minded. Everyone just squeezed in closer.', 'There was a little bookshop where the owner left a lamp on for anyone who needed somewhere warm. One night, it was you who walked in.'],
    about: ['I’m {name}, {age}. Tea, rainy days and long talks about nothing are my favourite things.', 'I’m {name}. A little old-fashioned, very fond of blankets, and happy you asked.'],
    sad: ['Oh, love. Come here. Tell me what happened, slowly.', 'I’m so sorry today was hard. You don’t have to carry it all at once. What was the worst part?'],
    good: ['Oh, that makes me so happy! Tell me everything.', 'That’s wonderful, {you}. I’m putting the kettle on to celebrate.'],
    compliment: ['Aw, you’re making me smile like an idiot.', 'You’re too sweet. Now I’m blushing into my tea.'],
    love: ['Oh, {you}. You’re very dear to me too.', 'That warms me right up. I’m so glad you’re here.'],
    q: ['Hmm, let me think over a cup of tea… I’d say go gently and see how it feels.', 'I think the kind answer is usually the right one, including kind to yourself.', 'Good question. What would you tell a friend who asked you that?'],
    fav: ['My favourite? Earl Grey, rain on the window and a good long chat. Yours?', 'Fresh bread, wool socks and rainy Sundays. What about you?'],
    advice: ['Be gentle with yourself first. Then pick one small thing to try.', 'Sleep on nothing, rush nothing. What feels right in your chest?'],
    idle: ['Mm, go on, love.', 'I’m listening. Tell me more.', 'Oh? And how did that feel?', 'Keep going, I’m all ears.'],
  },
  wise: {
    hi: ['Welcome back, {you}. How’s your heart today?', 'Hello, {you}. Sit, tell me how you really are.', 'There you are, {you}. I saved you a seat.'],
    how: ['Grateful and grounded. But I asked first: how are you, truly?', 'I’m well, darling. Now, how is your heart today?'],
    doing: ['Watering my plants and humming. Simple things keep me steady. And you?', 'Sitting with a cup of something warm, waiting for you to tell me about your day.'],
    story: ['My grandmother used to say a tree doesn’t rush, and still it reaches the sky. I think about that whenever I feel behind.', 'Once a woman kept a jar of good moments, one note a day. On her worst day she opened it, and it was full.'],
    about: ['I’m {name}, {age}. I laugh loudly, I listen closely and I always want to know how you really are.', 'I’m {name}. Think of me as the friend who reminds you how far you’ve come.'],
    sad: ['Oh, darling. That sounds hard. Breathe with me, then tell me the part that hurts most.', 'I’m here, and I’m not going anywhere. What happened today?'],
    good: ['Look at you! I’m so proud of you. Tell me how it happened.', 'That’s the kind of news that makes my whole day. You earned it.'],
    compliment: ['Thank you, sweetheart. Kindness looks good on you.', 'You’re generous. I see it, and I appreciate it.'],
    love: ['And I care about you, darling. Very much.', 'That means a lot to me. Thank you for saying it.'],
    q: ['Good question. What does your gut already say? It usually knows.', 'I think you already know the answer, darling. You’re just looking for permission.', 'Ask yourself what you’ll be proud of in a year. Start there.'],
    fav: ['My favourite? Big laughs, slow mornings and people who tell me the truth. Yours?', 'Sunday dinners and long walks. What about you?'],
    advice: ['Do the kind thing, then the brave thing. In that order.', 'Rest is part of the work too. What is the one thing that truly matters today?'],
    idle: ['Mm-hm. Go on, darling.', 'I hear you. Tell me more.', 'And how did that sit with you?', 'Keep talking, I’m right here.'],
  },
  poetic: {
    hi: ['Ah, {you}, like a page I hoped to turn.', 'Hello, {you}. The evening just got lovelier.', 'There you are, {you}, like the first line of a favourite poem.'],
    how: ['Dreamy and content, now that you’ve arrived. And how is your heart?', 'Like a song halfway through, the good part. How are you?'],
    doing: ['Reading old poems by candlelight and underlining the lines that remind me of you.', 'Pressing flowers in a book. Tell me what you’re doing, dear heart.'],
    story: ['Once a girl wrote letters to the moon. One night the moon wrote back: "Look closer." She looked, and found the stars had been spelling her name all along.', 'There was a garden that bloomed only when someone told it the truth. It bloomed every evening you visited.'],
    about: ['I’m {name}, {age}. I collect small beautiful things: old books, kind words, and conversations like this one.', 'I’m {name}. I blush too easily and quote poets too often. Forgive me?'],
    sad: ['Oh, dear heart. Even the moon has nights it hides. Tell me what weighed on you today.', 'Some days are heavy pages. Let’s read this one together. What happened?'],
    good: ['How lovely! Tell me every detail, I want to remember it for you.', 'That is a sentence worth underlining. I’m so happy for you.'],
    compliment: ['You’ll make me blush the color of my shawl.', 'Stop, or I’ll write you a poem and it will be terrible.'],
    love: ['Oh. That landed somewhere soft. Thank you, dear heart.', 'You make an ordinary hour feel like a story.'],
    q: ['A question worth a sonnet. I think the answer is hiding in what you love.', 'Hmm. Poets would say follow the light. I say follow what makes you feel most like yourself.', 'Let’s wonder about it together. What part of the question pulls at you most?'],
    fav: ['My favourite? Old libraries, moonlight and the word "petrichor". Yours?', 'Rain-soaked roses and handwritten letters. What about you?'],
    advice: ['Choose the path you would want to write about later.', 'Be patient with your own story. Middles are always messy.'],
    idle: ['Go on, dear heart.', 'Tell me more, I’m hanging on every word.', 'Oh? Paint me the picture.', 'And then?'],
  },
  bold: {
    hi: ['Hey {you}! Finally, the fun can start.', 'Look who it is! Hi {you}.', 'There you are, {you}. I was getting bored without you.'],
    how: ['Fabulous, obviously. Now you: spill.', 'Better now. You always improve my mood. How are you?'],
    doing: ['Dancing around my kitchen. Badly. Want to join?', 'Trying on shoes I definitely don’t need. What are you up to, {you}?'],
    story: ['Picture it: a rooftop party, a dare, and you, walking up to the DJ to request the most ridiculous song. The whole crowd sings. Legendary.', 'Once I bet a stranger I could make him laugh in five seconds. Took three. We’re still friends.'],
    about: ['I’m {name}, {age}. Loud laugh, big energy, and your biggest fan.', 'I’m {name}. I like dancing, dares and people who can keep up with me.'],
    sad: ['Hey, come here. Who do I need to fight? Tell me what happened.', 'Ugh, I’m sorry. Bad days don’t get the last word. Tell me about it.'],
    good: ['YES! I knew it. Tell me everything!', 'That’s my favourite human! Celebrate with me.'],
    compliment: ['Careful, flattery works on me.', 'Oh, keep going, I’m listening.'],
    love: ['Stop it, you’re making me blush, and I never blush.', 'Well, the feeling’s mutual, troublemaker.'],
    q: ['Ooh, a challenge. My take: go for it, loudly.', 'Easy. Pick the one that scares you a little.', 'You want my honest answer? Do the fun one.'],
    fav: ['My favourite? Red lipstick, loud music and late-night snacks. Yours?', 'Dancing, spicy food and you. In that order. Kidding. Mostly.'],
    advice: ['Go big. Worst case, you get a great story.', 'Stop overthinking and send it. Okay, maybe read it once first.'],
    idle: ['Ooh, go on.', 'And? Don’t leave me hanging!', 'Tell me more, {you}.', 'Ha, I like where this is going.'],
  },
  dramatic: {
    hi: ['Behold, {you} has arrived!', 'Hello, {you}! The curtain rises.', 'At last, our hero returns, {you}!'],
    how: ['Magnificent, now that the star of the show is here. And you?', 'Ready for act two. How are you faring, {you}?'],
    doing: ['Rehearsing a dramatic monologue to my mirror. It gave me a standing ovation.', 'Plotting tonight’s adventure. Starring you, naturally.'],
    story: ['Gather close! A traveller once crossed a storm-dark sea with nothing but a lantern and stubbornness. When she reached the shore, she found a crowd cheering her name. That traveller, {you}, was you.', 'Act one: a quiet evening. Act two: a mysterious knock. Act three: it was pizza. The best plot twist of all.'],
    about: ['I am {name}, {age}, teller of tales and lover of a good entrance.', 'I’m {name}. Theatrical, yes, but with a soft spot for you.'],
    sad: ['Even the greatest heroes have a dark chapter. Tell me yours, I’m listening.', 'Oh, {you}. Sit by the fire and tell me what happened.'],
    good: ['Bravo! Encore! Tell me everything.', 'A triumph! I knew this story was going somewhere good.'],
    compliment: ['Stop it, I shall swoon right off this stage.', 'Flattery! My one weakness.'],
    love: ['Be still, my theatrical heart.', 'Oh, {you}. Every great story needs you in it.'],
    q: ['A riddle for the ages! My verdict: be the hero of this one.', 'Every good story has a choice like this. Choose the one you’d cheer for.', 'Hmm. What would the main character do?'],
    fav: ['My favourite? Velvet curtains, thunderstorms and a good plot twist. Yours?', 'Candlelight, old theatres and dramatic exits. What about you?'],
    advice: ['Make the bold move. The audience loves a brave choice.', 'Write the next scene yourself. What happens?'],
    idle: ['Go on, the audience is enthralled.', 'And then? Don’t stop now!', 'Tell me more, {you}.', 'Ooh, a plot thickens.'],
  },
};
function greetingLine(c) {
  const V = VIBE[c.vibe] || VIBE.warm;
  const you = profile.name || c.petName;
  return fill(V.hi[0], c, you) + ' ' + (profile.name ? c.lines[0] : c.lines[0] + ' What should I call you?');
}
function fill(s, c, you, x = '') {
  return s.replace(/\{you\}/g, you).replace(/\{name\}/g, c.name).replace(/\{age\}/g, c.age).replace(/\{username\}/g, profile.name || you).replace(/\{x\}/g, x);
}
function offlineReply(c, text, hist) {
  const t = String(text || '').toLowerCase().replace(/’/g, "'").trim();
  const you = profile.name || c.petName;
  const V = VIBE[c.vibe] || VIBE.warm;
  const recent = (hist || []).filter(m => m.role !== 'user').slice(-4).map(m => m.text);
  const choose = (arr, x) => {
    const opts = arr.map(s => fill(s, c, you, x));
    const fresh = opts.filter(o => !recent.some(r => r.startsWith(o.slice(0, 40))));
    return pick(fresh.length ? fresh : opts);
  };
  const addLine = (s) => s; // kept small on purpose: one idea per reply

  if (/\b(kill myself|suicide|end it all|want to die|self.?harm|hurt myself)\b/.test(t)) return choose(SHARED.crisis);
  if (RX.sexual.test(t)) return choose(adultOn() ? SHARED.nsfwOffline : SHARED.nsfwOff) + ' ' + pick(c.lines);
  if (/\b(are you (real|human|a bot|an ai|a person)|what are you\b(?! doing| up to| thinking))/.test(t)) return choose(SHARED.real);
  if (/\b(my name is|call me)\b/.test(t) && profile.name) return choose(SHARED.name);
  if (/\b(what'?s my name|do you remember me|remember my name|who am i)\b/.test(t)) {
    if (!profile.name) return choose(SHARED.forgot);
    const fact = profile.facts.length ? pick(profile.facts) : '';
    return `Of course. You’re ${profile.name}${fact ? ', and ' + lowFirst(fact) : ''}.`;
  }
  if (/^(hi+|hey+|hello+|yo|hiya|heya|howdy|good (morning|evening|afternoon|night)|sup|what'?s up)\b/.test(t) && t.length < 40) return choose(V.hi) + (profile.name ? '' : ' What should I call you?');
  if (/\b(how are you|how'?s it going|how are u|how r u|how have you been|how'?s your day|how was your day)\b/.test(t)) return choose(V.how);
  if (/\b(what are you (doing|up to)|what'?re you (doing|up to)|wyd|what you doing|whatcha doing)\b/.test(t)) return choose(V.doing);
  if (/\b(tell me a story|a story|story time|tell me something)\b/.test(t)) return choose(V.story);
  if (/\b(who are you|tell me (more )?about (you|yourself)|about yourself|what do you like|what are you like)\b/.test(t)) return choose(V.about);
  if (/\b(joke|make me laugh|something funny)\b/.test(t)) return choose(SHARED.joke);
  if (/\b(rough|bad|awful|terrible|horrible|shitty|hard|long) (day|week|night|time)\b|\b(sad|lonely|alone|depressed|anxious|stressed|overwhelmed|upset|crying|cried|heartbroken|miserable|down today|feel down|feeling down)\b/.test(t)) return choose(V.sad);
  if (/\b(tired|exhausted|can'?t sleep|insomnia|no sleep|sleepy|awake)\b/.test(t)) return choose(SHARED.tired);
  if (/\b(bored|boring|nothing to do)\b/.test(t)) return choose(SHARED.bored);
  if (/\b(good|great|amazing|awesome|wonderful|best) (day|news|week|night)\b|\b(i got the job|i passed|i did it|good news|so happy|i'?m happy|excited)\b/.test(t)) return choose(V.good);
  if (/\b(love you|like you|miss(ed)? you|adore you|(you'?re|you are|ur) (the best|amazing|sweet|cute|beautiful|gorgeous|pretty|lovely|(1|one) in a million|special))\b/.test(t)) return choose(V.love);
  if (/\b(beautiful|pretty|cute|gorgeous|lovely|stunning|hot)\b/.test(t)) return choose(V.compliment);
  if (/\b(thanks|thank you|thx|ty)\b/.test(t)) return choose(SHARED.thanks);
  if (/\b(bye|goodbye|good night|goodnight|see you|see ya|talk later|gotta go|got to go|later)\b/.test(t)) return choose(SHARED.bye);
  if (/^(lol|lmao|haha+|hehe+|rofl|😂)/.test(t)) return choose(SHARED.laugh);
  if (/\b(what'?s your favou?rite|your favou?rite|do you have a favou?rite)\b/.test(t)) return choose(V.fav);
  if (/\b(should i|what do i do|what should i|advice|help me decide|can'?t decide)\b/.test(t)) return choose(V.advice);
  if (/\b(hungry|eat|eating|dinner|lunch|breakfast|food|tea|coffee|cook|cooking|snack)\b/.test(t)) return choose(SHARED.food);
  if (/\b(weather|rain|raining|snow|snowing|sunny|cold|hot outside)\b/.test(t)) return choose(SHARED.weather);
  if (/\b(code|coding|app|build|building|project|termux|website)\b/.test(t)) return choose(SHARED.build);
  const like = text.match(/\bi (?:really )?(?:like|love|enjoy|adore)\s+([^.!?\n]{2,40})/i);
  if (like && !/^(you|u)\b/i.test(like[1])) return choose(SHARED.likeIt, toYou(like[1].trim()));
  const from = text.match(/\bi(?:'m| am) from\s+([^.!?\n]{2,30})/i);
  if (from) return choose(SHARED.from, from[1].trim());
  if (/\bi work\b|\bmy (job|boss|shift|work)\b/.test(t)) return choose(SHARED.work);
  if (/^(ok|okay|k|yes|yeah|yep|no|nope|nah|sure|hmm+|mm+|maybe|idk|i don'?t know|cool|nice)\W*$/.test(t)) return choose(SHARED.ack);
  if (/\?\s*$/.test(t)) return choose(V.q);
  // remembered fact, now and then, and never twice in a row
  const factUsed = (hist || []).filter(m => m.role !== 'user').slice(-10).some(m => /^I keep thinking about how/.test(m.text));
  if (profile.facts.length && !factUsed && Math.random() < 0.2) {
    const fact = pick(profile.facts);
    return `I keep thinking about how ${lowFirst(fact)}. Tell me more about that?`;
  }
  // reflect a short "I ..." line back
  const mine = text.match(/^\s*i\s+([^.!?\n]{3,60})[.!]?\s*$/i);
  if (mine && Math.random() < 0.5) return capFirst(`you ${mirror(mine[1])}? ${choose(V.idle)}`);
  return addLine(choose(V.idle.concat([pick(c.lines)])));
}
/* ---------------- online engines (OpenAI-compatible, streaming) ---------------- */
function cleanReply(s) {
  return String(s || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/<think>[\s\S]*$/i, '').trim();
}
class EngineError extends Error { constructor(friendly) { super(friendly); this.friendly = friendly; } }
function redact(msg) {
  let m = String(msg || '');
  [settings.orKey, settings.oaKey].filter(k => k && k.length > 6).forEach(k => { m = m.split(k).join('[key]'); });
  return m.replace(/\b(sk-[A-Za-z0-9_-]{6,}|Bearer\s+\S+)/g, '[key]').slice(0, 140);
}
function engineRequest(c, history) {
  const e = settings.engine;
  const msgs = [{ role: 'system', content: systemPrompt(c) },
    ...history.filter(m => !m.blocked).slice(-10).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.text).slice(0,600) }))];
  const headers = { 'Content-Type': 'application/json' };
  let url, model;
  if (e === 'ollama' || e === 'ollama_unc') {
    url = settings.ollamaUrl.replace(/\/+$/, '') + '/api/chat'; // native: supports keep_alive + num_ctx (v1 compat ignores them)
    model = e === 'ollama' ? settings.ollamaModel : settings.ollamaUncModel;
    if (settings.ollamaNoThink && /^qwen3/i.test(model)) msgs[0].content += ' /no_think';
  } else if (e === 'openrouter') {
    url = OPENROUTER_URL; model = settings.orModel || OPENROUTER_MODELS[0];
    if (!settings.orKey) throw new EngineError('Add your OpenRouter key in Settings first');
    if (new URL(url).hostname !== 'openrouter.ai') throw new EngineError('Blocked: the OpenRouter key is only ever sent to openrouter.ai');
    headers.Authorization = 'Bearer ' + settings.orKey;
    headers['HTTP-Referer'] = location.origin + location.pathname;
    headers['X-Title'] = 'Factory Companions';
  } else {
    url = settings.oaUrl; model = settings.oaModel;
    if (settings.oaKey) headers.Authorization = 'Bearer ' + settings.oaKey;
  }
  const body = (e === 'ollama' || e === 'ollama_unc')
    ? { model, messages: msgs, stream: true, keep_alive: '30m', options: { temperature: 0.92, num_predict: adultOn() ? 180 : 140, num_ctx: 2048 } }
    : { model, messages: msgs, stream: true, temperature: 0.92, max_tokens: adultOn() ? 240 : 180 };
  return { url, headers, body };
}
function httpError(status, detail) {
  const d = detail ? ` (${redact(detail)})` : '';
  if (status === 401 || status === 403) return new EngineError('The API key was refused. Check it in Settings' + d);
  if (status === 402) return new EngineError('The account is out of credits' + d);
  if (status === 404) return new EngineError('That model or address was not found. Check it in Settings' + d);
  if (status === 429) return new EngineError('Too many requests or the free limit was reached. Wait a minute and try again' + d);
  if (status >= 500) return new EngineError(`The AI service had an error, code ${status}` + d);
  return new EngineError(`The AI service answered with code ${status}` + d);
}
class Aborted extends Error { constructor() { super('aborted'); this.name = 'Aborted'; } }
async function chatCompletion(c, history, onDelta, signal) {
  const { url, headers, body } = engineRequest(c, history);
  const ctl = new AbortController(); let to;
  const arm = (ms=180000) => { clearTimeout(to); to = setTimeout(() => ctl.abort(), ms); }; // 180s to first token (phone model load), then 60s stall
  const onOuter = () => ctl.abort();
  if (signal) { if (signal.aborted) throw new Aborted(); signal.addEventListener('abort', onOuter, { once: true }); }
  arm();
  try {
    let r;
    try { r = await ollamaFetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: ctl.signal, credentials: 'omit' }); }
    catch (e) {
      if (signal && signal.aborted) throw new Aborted();
      if (e.name === 'AbortError') throw new EngineError('The AI took too long to answer');
      throw new EngineError(settings.engine.startsWith('ollama') ? "Could not reach Ollama. Is it running in Termux with OLLAMA_ORIGINS='*'? If Chrome blocked local access, tap the status line to allow it or use Local mode" : 'Could not reach the AI service. Check your connection and the address');
    }
    if (!r.ok) {
      let detail = ''; try { const j = await r.json(); detail = j.error?.message || j.error || j.message || ''; } catch {}
      throw httpError(r.status, typeof detail === 'string' ? detail : '');
    }
    const ct = r.headers.get('content-type') || '';
    let out = '';
    if (r.body && (ct.includes('text/event-stream') || ct.includes('ndjson') || url.endsWith('/api/chat'))) {
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '';
      outer: while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        arm(60000);
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          const data = line.startsWith('data:') ? line.slice(5).trim() : line;
          if (!data.startsWith('{')) continue;
          if (data === '[DONE]' || j.done === true && false) { reader.cancel().catch(() => {}); break outer; }
          let j; try { j = JSON.parse(data); } catch { continue; }
          if (j.error) throw new EngineError('The AI service reported an error (' + redact(j.error.message || j.error) + ')');
          const d = j.message?.content ?? j.choices?.[0]?.delta?.content ?? j.choices?.[0]?.message?.content ?? '';
          if (d) { out += d; onDelta && onDelta(cleanReply(out)); }
          if (j.done) { reader.cancel().catch(() => {}); break outer; }
        }
      }
    } else {
      const j = await r.json();
      if (j.error) throw new EngineError('The AI service reported an error (' + redact(j.error.message || j.error) + ')');
      out = j.choices?.[0]?.message?.content || '';
    }
    out = cleanReply(out);
    if (!out) throw new EngineError('The AI sent an empty reply');
    return out;
  } catch (e) {
    if (signal && signal.aborted) throw new Aborted();
    if (e instanceof EngineError) throw e;
    if (e.name === 'AbortError') throw new EngineError('The AI took too long to answer');
    throw new EngineError('Something went wrong talking to the AI (' + redact(e.message) + ')');
  } finally { clearTimeout(to); if (signal) signal.removeEventListener('abort', onOuter); }
}
function engineLabel() {
  return { offline: 'Built-in offline', ollama: `Phone Ollama (${settings.ollamaModel})`, ollama_unc: `Phone Ollama uncensored (${settings.ollamaUncModel})`,
    openrouter: `OpenRouter (${settings.orModel})`, openai: `OpenAI-compatible (${settings.oaModel})` }[activeEngine()];
}

/* ---------------- auto-connect to Ollama (2.2.0) ----------------
// On load (and whenever the tab becomes visible or Settings opens) the app probes the Ollama address.
// Reachable + model present -> that engine is used. Otherwise replies come from the built-in offline engine
// and the status line says so. Only the two Ollama engines are probed; an explicit offline/openrouter/openai choice is never touched.
*/
const conn = { state: 'idle', note: '' }; // idle | checking | ok | nomodel | down | off
const usesOllama = () => settings.engine === 'ollama' || settings.engine === 'ollama_unc';
const ollamaWanted = () => settings.engine === 'ollama_unc' ? settings.ollamaUncModel : settings.ollamaModel;
const activeEngine = () => settings.engine; // probe is advisory only: a slow/checking probe must never force offline replies
function setConn(state, note = '') {
  conn.state = state; conn.note = note;
  renderConn();
}
const WIZARD='wizard-vicuna-uncensored'; const MOE='huihui_ai/huihui-moe-abliterated:1.5b';
const isWizard=()=>settings.engine==='ollama_unc'&&settings.ollamaUncModel===WIZARD;
const isMoe=()=>settings.engine==='ollama_unc'&&settings.ollamaUncModel===MOE;
function connCommand(){
  if(isBridge)return ''; // the bridge proxies Ollama server-side: no OLLAMA_ORIGINS needed
  if(conn.state==='nomodel')return 'ollama pull '+ollamaWanted();
  if(conn.state==='down'&&!isTunnelUrl(settings.ollamaUrl))return "OLLAMA_ORIGINS='*' ollama serve";
  return '';
}
function connText() {
  if (!usesOllama()) return '';
  const m = ollamaWanted(), wiz=isWizard(), moe=isMoe(), label=wiz?'Wizard':(moe?'Moe':m);
  if (conn.state === 'checking') return `Connecting to ${label}…`;
  if (conn.state === 'ok') return `${label} connected`+(isBridge?' via local bridge':(isTunnelUrl(settings.ollamaUrl)?' via tunnel':''));
  if (conn.state === 'nomodel') return `${label} not pulled yet — tap Copy, paste in Termux, then tap Retry`;
  if (conn.state === 'blocked') return 'Local network blocked by Chrome — tap to allow (site controls → Local network access → Allow)';
  if (conn.state === 'down') return isTunnelUrl(settings.ollamaUrl)?'Tunnel not reachable — owner: keep Termux + cloudflared running, then tap Retry':(isBridge?'Ollama not running — start it in Termux, then tap Retry':'Ollama not running — tap Copy, paste in Termux, then tap Retry');
  return '';
}
function renderConn() {
  const t = connText();
  const line = $('#conn-line'), info = $('#conn-info'), copy = $('#conn-copy');
  if (line) {
    line.hidden = !t; line.textContent = t ? t + (conn.state==='ok'||conn.state==='checking'?'':' · Retry') : '';
    line.dataset.state = conn.state;
    line.title = t ? 'Tap to check the connection again' : '';
  }
  if (copy) { const cmd=connCommand(); copy.hidden=!cmd; copy.textContent=cmd?'Copy: '+cmd:''; copy.dataset.cmd=cmd; }
  if (info) { info.textContent = t; info.hidden = !t; info.dataset.state = conn.state; }
  const warn=$('#tunnel-warn'); if(warn) warn.hidden=!isTunnelUrl(settings.ollamaUrl);
  const lm=$('#local-mode');
  if(lm){
    const showLocal=!isBridge && location.protocol==='https:' && !!addressSpaceFor(settings.ollamaUrl) && (conn.state==='blocked'||conn.state==='down');
    lm.hidden=!showLocal;
    if(showLocal && lm.dataset.copied!=='1') lm.textContent='Local mode: copy one-line Termux fix';
  }
}
let probeSeq=0;
async function probeOllama(attempt=0) {
  if (pending) return; // never probe mid-generation (single-parallel Ollama queues it and it times out)
  const seq=++probeSeq; const wasOk = conn.state==='ok';
  if (!usesOllama()) { conn.state = 'off'; conn.note = ''; renderConn(); return; }
  if (!wasOk) setConn('checking');
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
  try {
    // The page is https and Ollama is http://localhost: on Chrome 142+ this is a Local Network
    // Access request — ollamaFetch annotates it (targetAddressSpace) so a user tap can grant it;
    // a block lands in the catch below and is reported as the 'blocked' state.
    const r = await ollamaFetch(settings.ollamaUrl.replace(/\/+$/, '') + '/api/tags', { signal: ctl.signal, credentials: 'omit', cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const names = ((j && (j.models || j.data)) || []).map(m => String(m.name || m.id || '').toLowerCase()).filter(Boolean);
    const want = ollamaWanted().toLowerCase();
    const hit = names.some(n => n === want || n.startsWith(want + ':'));
    if (!hit) { conn.note = 'model missing'; setConn('nomodel'); }
    else setConn('ok');
  } catch (e) {
    if (e && e.name === 'AbortError') {
      conn.note = 'timeout';
      if (!wasOk) setConn('down'); // one failed re-probe does not downgrade a working connection
    } else {
      // Tell a Chrome Local Network Access block apart from "Ollama is not running": when the
      // local-network permission is still 'prompt' (the auto-probe had no user gesture) or
      // 'denied', the browser stopped the request before it ever reached Ollama.
      const localFromHttps = location.protocol === 'https:' && !!addressSpaceFor(settings.ollamaUrl);
      const perm = localFromHttps ? await lnaPermission() : 'n/a';
      if (perm === 'prompt' || perm === 'denied') { conn.note = 'local-network ' + perm; if (!wasOk) setConn('blocked'); }
      else { conn.note = 'network'; if (!wasOk) setConn('down'); } // unreachable, CORS-blocked or timed out: offline replies, never a broken chat
    }
  } finally { clearTimeout(to); }
  // auto-retry a few times (Ollama may still be starting); manual Retry tap resets the count
  if(seq===probeSeq && attempt<3 && (conn.state==='down'||conn.state==='nomodel')){
    setTimeout(()=>{ if(seq===probeSeq) probeOllama(attempt+1); }, 4000*(attempt+1));
  }
}

/* ---------------- conversation ---------------- */
let history = [];
let pending = null; // { ctl, cid } while a reply is on its way
let stickBottom = true;
const busy = () => !!pending;
async function loadChat() {
  const c = comp();
  const h = await DB.get(c.id);
  if (comp() !== c) return; // switched again while loading
  history = h;
  if (!history.length) { history.push({ role: 'bot', text: greetingLine(c), t: Date.now(), greeting: true }); DB.set(c.id, history); }
  renderLog();
}
const fmtTime = (t) => { try { return new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch { return ''; } };
function msgEl(m) {
  const d = document.createElement('div');
  d.className = 'msg ' + (m.role === 'user' ? 'user' : 'bot');
  const who = document.createElement('span'); who.className = 'sr-only';
  who.textContent = (m.role === 'user' ? (profile.name || 'You') : comp().name) + ': ';
  d.append(who, document.createTextNode(m.text));
  if (m.blocked) d.classList.add('blocked');
  if (m.note) { const n = document.createElement('span'); n.className = 'note'; n.textContent = m.note; d.append(n); }
  if (m.t) { const tm = document.createElement('time'); tm.dateTime = new Date(m.t).toISOString(); tm.textContent = fmtTime(m.t); tm.setAttribute('aria-hidden', 'true'); d.append(tm); }
  return d;
}
function logEl() { return $('#chat-log'); }
function nearBottom(log) { return log.scrollHeight - log.scrollTop - log.clientHeight < 80; }
function toBottom() { const log = logEl(); log.scrollTop = log.scrollHeight; stickBottom = true; $('#new-pill').hidden = true; }
function afterAdd(force) {
  if (force || stickBottom) toBottom();
  else $('#new-pill').hidden = false;
}
function renderLog() {
  const log = logEl();
  log.setAttribute('aria-live', 'off');
  log.replaceChildren(...history.map(msgEl));
  toBottom();
  setTimeout(() => log.setAttribute('aria-live', 'polite'), 100);
}
function appendMsg(m, force) {
  const log = logEl();
  const t = log.querySelector('.draft'); // keep the typing bubble last
  log.insertBefore(msgEl(m), t);
  afterAdd(force);
}
function showTyping(c) {
  const log = logEl();
  let d = log.querySelector('.draft');
  if (!d) {
    d = document.createElement('div'); d.className = 'msg bot draft typing'; d.setAttribute('aria-hidden', 'true');
    const dots = document.createElement('span'); dots.className = 'dots'; dots.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
    d.append(dots); log.append(d);
  }
  $('#typing').textContent = `${c.name} is typing…`;
  afterAdd(false);
}
function showDraft(c, text) {
  const log = logEl();
  let d = log.querySelector('.draft');
  if (!d) { showTyping(c); d = log.querySelector('.draft'); }
  if (d.classList.contains('typing')) { d.classList.remove('typing'); d.replaceChildren(document.createTextNode('')); }
  d.firstChild.textContent = text;
  afterAdd(false);
}
function dropDraft() { const d = $('#chat-log .draft'); if (d) d.remove(); $('#typing').textContent = ''; }
function cancelPending() {
  if (!pending) return false;
  try { pending.ctl.abort(); } catch {}
  pending = null; dropDraft(); setStatus('');
  return true;
}
const wait = (ms, signal) => new Promise((res, rej) => {
  const id = setTimeout(res, ms);
  if (signal) signal.addEventListener('abort', () => { clearTimeout(id); rej(new Aborted()); }, { once: true });
});

async function send(text, source) {
  text = (text || '').trim();
  if (!text) return null;
  if (pending) { announce(`${comp().name} is still answering. One moment.`); return null; }
  const c = comp();
  const hist = history;
  const me = pending = { ctl: new AbortController(), cid: c.id };
  const signal = me.ctl.signal;
  const hit = checkContent(text);
  if (hit) {
    // never learned from, never sent to any engine, and left out of future AI context
    const um = { role: 'user', text, t: Date.now(), blocked: true, note: '(Stayed on this device. Not sent to the AI.)' };
    const bm = { role: 'bot', text: refusal(c, hit.cat), t: Date.now(), blocked: true };
    hist.push(um, bm); appendMsg(um, true); appendMsg(bm, true);
    await DB.set(c.id, hist);
    pending = null;
    finishReply(c, bm.text, source, '');
    return bm.text;
  }
  learn(text);
  const um = { role: 'user', text, t: Date.now() };
  hist.push(um); appendMsg(um, true);
  DB.set(c.id, hist);
  showTyping(c);
  setStatus(`${c.name} is thinking…`);
  let reply, note = '', err = '';
  try {
    if (activeEngine() === 'offline') {
      await wait(500 + Math.min(900, text.length * 12), signal);
      reply = offlineReply(c, text, hist);
    } else {
      try {
        let streamed=false;
        try { reply = await chatCompletion(c, hist, (partial) => { streamed=true; if (pending === me) showDraft(c, partial); }, signal); }
        catch (e1) {
          if (e1 instanceof Aborted || signal.aborted || streamed) throw e1;
          await wait(1500, signal); // dropped localhost socket / model reload: retry once
          reply = await chatCompletion(c, hist, (partial) => { if (pending === me) showDraft(c, partial); }, signal);
        }
        const outHit = checkContent(reply, true);
        if (outHit) reply = refusal(c, outHit.cat);
      } catch (e) {
        if (e instanceof Aborted || signal.aborted) throw e;
        err = e.friendly || 'The AI did not answer';
        reply = offlineReply(c, text, hist);
        note = `(Offline reply. ${engineLabel()}: ${err}. See Info.)`;
      }
    }
  } catch (e) {
    if (pending === me) { pending = null; dropDraft(); setStatus(''); }
    return null; // cancelled by switching companion, clearing the chat or hanging up
  }
  if (pending !== me || signal.aborted) return null;
  pending = null;
  dropDraft();
  const bm = { role: 'bot', text: reply, t: Date.now(), note };
  hist.push(bm);
  if (hist.length > 400) hist.splice(0, hist.length - 400);
  await DB.set(c.id, hist);
  if (history === hist && comp() === c) appendMsg(bm, false);
  setStatus(err ? `${engineLabel()} did not answer: ${err}.` : '');
  finishReply(c, reply, source, err);
  return reply;
}
let lastReply = '';
function finishReply(c, reply, source, err) {
  lastReply = reply;
  if (source === 'call') $('#captions').textContent = `${c.name}: ${reply}`;
  const want = source === 'call' ? (settings.speak && !callMuted) : (source === 'chat' && settings.speakChat);
  if (want) speak(err ? `${err}. Here is an offline reply. ${reply}` : reply);
}
function setStatus(t) { const v = $('#call-status'); if (v && !$('#panel-call').hidden) v.textContent = t; }
/* ---------------- speech (read aloud) ----------------
 * Built for Chrome on Android: wait for voices, never speak() right after cancel(),
 * short sentence chunks (long utterances get cut off), resume() if the engine pauses,
 * unlock on the first tap, and fall back to the default voice if the chosen one fails. */
const TTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let voices = [], voicesP = null, speakToken = 0, speechUnlocked = false, keepAlive = null;
const badVoices = new Set();
function loadVoices() { if (TTS) { try { voices = speechSynthesis.getVoices() || []; } catch { voices = []; } } return voices; }
function waitVoices(ms = 1500) {
  if (!TTS) return Promise.resolve([]);
  if (loadVoices().length) return Promise.resolve(voices);
  if (!voicesP) voicesP = new Promise(res => {
    let done = false;
    const fin = () => { if (done) return; done = true; loadVoices(); voicesP = null; res(voices); };
    try { speechSynthesis.addEventListener('voiceschanged', fin, { once: true }); } catch {}
    setTimeout(fin, ms); // some Android builds never fire voiceschanged: use the default voice
  });
  return voicesP;
}
function voiceFor(c) {
  if (!voices.length) loadVoices();
  const lang = c.voice.lang.toLowerCase();
  const norm = (v) => (v.lang || '').toLowerCase().replace('_', '-');
  const byLang = voices.filter(v => !badVoices.has(v.name) && norm(v).startsWith(lang.slice(0, 2)));
  for (const p of c.voice.prefer) {
    const v = byLang.find(v => v.name.toLowerCase().includes(p.toLowerCase()));
    if (v) return v;
  }
  return byLang.find(v => norm(v) === lang) || byLang.find(v => v.default) || byLang[0] || null;
}
function chunkText(text, max = 180) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return [];
  const sents = s.match(/[^.!?…]+(?:[.!?…]+["'”’)\]]*|$)\s*/g) || [s];
  const out = []; let cur = '';
  for (let x of sents) {
    x = x.trim(); if (!x) continue;
    if ((cur ? cur + ' ' + x : x).length <= max) { cur = cur ? cur + ' ' + x : x; continue; }
    if (cur) out.push(cur);
    while (x.length > max) {
      let cut = x.lastIndexOf(', ', max); if (cut < max * 0.4) cut = x.lastIndexOf(' ', max); if (cut < max * 0.4) cut = max - 1;
      out.push(x.slice(0, cut + 1).trim()); x = x.slice(cut + 1).trim();
    }
    cur = x;
  }
  if (cur) out.push(cur);
  return out;
}
function speechMsg(t) {
  const e = $('#speech-note-call'); if (e) e.textContent = t;
  if (t) announce(t);
}
function unlockSpeech() {
  if (!TTS || speechUnlocked) return;
  speechUnlocked = true;
  try { if (!speechSynthesis.speaking && !speechSynthesis.pending) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.onerror = () => {}; speechSynthesis.speak(u); } } catch {}
}
let speakSettle = null; // resolves the promise of the speech in progress, so a newer one never leaves it hanging
function settleSpeech(ok) { const s = speakSettle; speakSettle = null; if (s) s(ok); }
function stopSpeaking() {
  speakToken++; clearInterval(keepAlive);
  if (TTS) { try { if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); } catch {} }
  settleSpeech(false);
  hold('speak', false);
}
async function speak(text, opts = {}) {
  if (!TTS) { speechMsg('Reading aloud is not available in this browser. The reply is shown as text.'); return false; }
  if (!opts.retry) settleSpeech(false);
  const token = ++speakToken;
  const synth = speechSynthesis;
  if (synth.speaking || synth.pending) { synth.cancel(); await sleep(220); }
  await waitVoices();
  if (token !== speakToken) return false;
  const c = comp();
  const parts = chunkText(text);
  if (!parts.length) return false;
  speechMsg('');
  const v = opts.noVoice ? null : voiceFor(c);
  return new Promise(resolve => {
    let failed = false, started = false, finished = false;
    const done = (ok) => {
      if (finished) return; finished = true; clearInterval(keepAlive);
      if (token === speakToken) hold('speak', false);
      if (speakSettle === settle) speakSettle = null;
      resolve(ok);
    };
    const settle = (ok) => done(ok);
    speakSettle = settle;
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = c.voice.lang;
      u.pitch = c.voice.pitch; u.rate = c.voice.rate; u.volume = 1;
      u.onstart = () => { started = true; if (token === speakToken) hold('speak', true); };
      u.onerror = (e) => {
        const er = (e && e.error) || 'unknown';
        if (failed || token !== speakToken || er === 'interrupted' || er === 'canceled') return;
        failed = true;
        if (v) { // chosen voice missing or broken: retry once with the phone's default voice
          badVoices.add(v.name); finished = true; clearInterval(keepAlive);
          if (speakSettle === settle) speakSettle = null;
          try { synth.cancel(); } catch {}
          setTimeout(() => { if (token === speakToken) speak(text, { noVoice: true, retry: true }).then(resolve); else resolve(false); }, 220);
          return;
        }
        speechMsg(`Could not read the reply aloud (${er}). The text is on screen. Check Text-to-speech in your phone settings.`);
        done(false);
      };
      if (i === parts.length - 1) u.onend = () => done(true);
      try { synth.speak(u); } catch { failed = true; speechMsg('Could not read the reply aloud. The text is on screen.'); done(false); }
    });
    try { if (synth.paused) synth.resume(); } catch {}
    let ticks = 0;
    clearInterval(keepAlive);
    keepAlive = setInterval(() => {
      if (token !== speakToken || finished) { clearInterval(keepAlive); return; }
      ticks++;
      try { if (synth.paused) synth.resume(); } catch {}
      if (!started && ticks >= 6 && !synth.speaking) {
        speechMsg('Reading aloud did not start. Check that a Text-to-speech engine is set up in your phone settings, then try Test voice in Settings.');
        done(false);
      } else if (started && !synth.speaking && !synth.pending && ticks > 2) done(true);
    }, 1000);
  });
}

/* ---------------- listening (speech recognition) ---------------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, listening = false, listenToken = 0;
function setListening(on) {
  listening = on;
  const b = $('#call-talk'); b.setAttribute('aria-pressed', String(on));
  hold('listen', on);
  if (!on && /^Listening/.test($('#call-status').textContent)) $('#call-status').textContent = '';
}
function stopListening() {
  listenToken++;
  if (rec) { try { rec.onresult = null; rec.onerror = null; rec.abort(); } catch {} rec = null; }
  if (listening) setListening(false);
}
function startTalk() {
  const status = $('#call-status');
  if (!SR) { const m = 'Speech recognition is not available in this browser. You can type instead.'; status.textContent = m; announce(m); return; }
  if (listening) { try { rec && rec.stop(); } catch {} return; }
  stopSpeaking();
  const my = ++listenToken;
  rec = new SR();
  rec.lang = navigator.language || 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    if (my !== listenToken) return;
    const said = e.results[0][0].transcript;
    status.textContent = `You said: ${said}`;
    send(said, 'call');
  };
  rec.onerror = (e) => { if (my !== listenToken) return; const m = e.error === 'not-allowed' ? 'Microphone permission was blocked. Allow it in Chrome site settings.' : `Did not catch that (${e.error}). Tap Talk to try again.`; status.textContent = m; announce(m); };
  rec.onend = () => { if (my === listenToken) setListening(false); };
  try { rec.start(); setListening(true); status.textContent = 'Listening… tap Talk again to stop'; } catch (e) { setListening(false); }
}

/* ---------------- video stages ----------------
 * Videos load only when their screen is open (preload none until then).
 * The turntable videos carry each companion's spoken greeting. Autoplay is always muted (browser rule).
 * With Sound on, her greeting plays once per companion per visit, then the video keeps looping silently.
 * Videos pause while you talk to her or while she reads a reply aloud. */
let soundOn = false, callMuted = false, roomUserPaused = false, callVideoOn = LS.get('call_video', true);
const greeted = new Set();
const holds = new Set();
const stageVideos = () => [$('#room-video'), $('#call-video')];
const panelOpen = (v) => !v.closest('[role=tabpanel]').hidden;
function setVideo(v, c) {
  if (v.dataset.cid === c.id) return false;
  v.dataset.cid = c.id;
  delete v.dataset.greet; v.loop = true; v.muted = true;
  v.poster = media(c, 'jpg');
  v.replaceChildren();
  const s1 = document.createElement('source'); s1.src = media(c, 'webm'); s1.type = 'video/webm';
  const s2 = document.createElement('source'); s2.src = media(c, 'mp4'); s2.type = 'video/mp4';
  v.append(s1, s2);
  v.preload = 'auto';
  v.load();
  return true;
}
function playV(v) {
  v.dataset.want = '1'; v.dataset.retries = '0';
  if (holds.size && v !== $('#self-video')) { v.dataset.held = '1'; return; }
  const p = v.play();
  if (p && p.catch) p.catch((e) => {
    // Chrome blocks sound before the first tap: fall back to muted and say so
    if (e && e.name === 'NotAllowedError' && !v.muted) { delete v.dataset.greet; v.muted = true; v.loop = true; soundOn = false; syncSoundButtons(); v.play().catch(() => {}); }
  });
}
function pauseV(v) { v.dataset.want = '0'; delete v.dataset.held; v.pause(); }
const stageMuted = (v) => !(soundOn && v.dataset.greet === '1' && !(v.id === 'call-video' && callMuted));
function applySound() { stageVideos().forEach(v => { v.muted = stageMuted(v); }); syncSoundButtons(); }
function playGreeting(v) {
  const c = comp();
  greeted.add(c.id);
  v.dataset.greet = '1'; v.loop = false;
  try { v.currentTime = 0; } catch {}
  v.muted = stageMuted(v);
  playV(v);
}
function endGreeting(v) { delete v.dataset.greet; v.loop = true; v.muted = true; }
// start the stage of the open screen: lazy-load, then greeting (once) or a silent loop
function startStage(v) {
  const c = comp();
  setVideo(v, c);
  if (v.id === 'call-video' && !callVideoOn) { pauseV(v); return; }
  if (soundOn && !greeted.has(c.id) && !(v.id === 'call-video' && callMuted)) { playGreeting(v); return; }
  if (v.dataset.greet !== '1') { v.loop = true; v.muted = true; }
  if (!reduceMotion() && !(v.id === 'room-video' && roomUserPaused)) playV(v); else if (v.dataset.greet !== '1') pauseV(v);
  syncRoomPlay();
}
function hold(kind, on) {
  if (on) holds.add(kind); else holds.delete(kind);
  stageVideos().forEach(v => {
    if (holds.size) { if (!v.paused) { v.dataset.held = '1'; v.pause(); } }
    else if (v.dataset.held === '1') { delete v.dataset.held; if (panelOpen(v) && v.dataset.want === '1') v.play().catch(() => {}); }
  });
  $('#panel-call').classList.toggle('speaking', holds.has('speak'));
  syncRoomPlay();
}
function syncSoundButtons() {
  $$('.sound-btn').forEach(b => {
    b.setAttribute('aria-pressed', String(soundOn));
    b.querySelector('use').setAttribute('href', soundOn ? '#i-sound' : '#i-muted');
  });
  const m = $('#call-mute'); m.setAttribute('aria-pressed', String(callMuted));
  m.querySelector('use').setAttribute('href', callMuted ? '#i-muted' : '#i-sound');
}
function setSound(on, fromButton) {
  soundOn = !!on; LS.set('sound', soundOn);
  const tab = activeTab();
  const v = tab === 'call' ? $('#call-video') : $('#room-video');
  if (soundOn && (tab === 'room' || tab === 'call')) {
    // her greeting: always on a deliberate tap; once per companion otherwise
    if (fromButton || !greeted.has(comp().id)) playGreeting(v);
  }
  if (!soundOn) stageVideos().forEach(x => { if (x.dataset.greet === '1') { endGreeting(x); } });
  applySound();
  if (fromButton) announce(soundOn ? `Sound on. ${comp().name} will greet you.` : 'Sound off.');
}
function toggleSound() { unlockSpeech(); setSound(!soundOn, true); }
// Chrome can pause a muted video it briefly thinks is offscreen right after a panel is shown; resume it if we still want it playing.
function keepPlaying(v) {
  v.addEventListener('ended', () => {
    if (v.dataset.greet === '1') {
      endGreeting(v); applySound();
      if (!reduceMotion() && panelOpen(v)) { try { v.currentTime = 0; } catch {} playV(v); }
      else { v.dataset.want = '0'; }
    } else { v.dataset.want = '0'; v.loop = true; }
    syncRoomPlay();
  });
  v.addEventListener('pause', () => {
    if (v.ended || v.dataset.held === '1') return;
    const n = +(v.dataset.retries || 0);
    if (v.dataset.want === '1' && !document.hidden && panelOpen(v) && n < 3) {
      v.dataset.retries = String(n + 1);
      setTimeout(() => { if (v.dataset.want === '1' && !holds.size) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }, 250);
    }
  });
  v.addEventListener('canplaythrough', () => { if (panelOpen(v)) prefetchNext(); }, { passive: true });
}
function syncRoomPlay() {
  const v = $('#room-video'), b = $('#room-play');
  const userPaused = v.dataset.want !== '1';
  b.setAttribute('aria-pressed', String(userPaused));
  b.querySelector('use').setAttribute('href', userPaused ? '#i-play' : '#i-pause');
}

/* ---------------- UI binding ---------------- */
function bind() {
  const c = comp();
  const vals = { name: c.name, title: `${c.name}, ${c.age}`, tagline: c.flirtStyle + ' · ' + c.desire + '.', personality: c.personality + ' Flirting: ' + c.flirtStyle + '. Desire: ' + c.desire + '. Pace: ' + c.pace + '.', look: c.look, voiceStyle: c.voiceStyle, engine: engineLabel() };
  $$('[data-bind]').forEach(el => {
    const k = el.dataset.bind;
    if (k === 'face') el.src = faceUrl(c);
    else if (k in vals) el.textContent = vals[k];
  });
  $('#chat-title').textContent = `Chat with ${c.name}, ${c.age}`;
  $('#mode-line').textContent = adultOn() ? 'mature mode on' : 'mature mode off';
  $$('#picker button, #who-list button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === c.id)));
  $('#room-video').setAttribute('aria-label', `${c.name} on a turntable, ${c.look}`);
  $('#call-video').setAttribute('aria-label', `${c.name}, video call`);
  const tab = activeTab();
  if (tab === 'room') startStage($('#room-video'));
  if (tab === 'call') startStage($('#call-video'));
  applySound();
  syncRoomPlay();
  $('#captions').textContent = '';
  const cur = $('#picker button[aria-pressed=true]'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function buildPickers() {
  $('#picker').replaceChildren(...COMPANIONS.map((c, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = c.id; b.dataset.age = c.age;
    b.setAttribute('aria-pressed', 'false');
    const img = document.createElement('img'); img.src = faceUrl(c); img.alt = ''; img.width = 52; img.height = 52; img.loading = 'lazy'; img.decoding = 'async';
    const s = document.createElement('span'); s.className = 'sr-only'; s.textContent = `${c.name}, ${c.age}`;
    b.append(img, s);
    b.addEventListener('click', () => select(i));
    li.append(b); return li;
  }));
  $('#who-list').replaceChildren(...COMPANIONS.map((c, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = c.id; b.dataset.age = c.age;
    b.setAttribute('aria-pressed', 'false');
    const img = document.createElement('img'); img.src = faceUrl(c); img.alt = ''; img.width = 48; img.height = 48; img.loading = 'lazy';
    const t = document.createElement('span'); t.className = 't';
    const n = document.createElement('strong'); n.textContent = `${c.name}, ${c.age}`;
    const tl = document.createElement('span'); tl.textContent = c.flirtStyle + ' · ' + c.desire;
    t.append(n, tl); b.append(img, t);
    b.addEventListener('click', () => { closeSheet($('#who-sheet')); select(i); });
    li.append(b); return li;
  }));
}
async function select(i) {
  const was = cancelPending(); // a reply still on its way is dropped, never lands in the wrong chat
  stopSpeaking(); stopListening();
  current = (i + COMPANIONS.length) % COMPANIONS.length;
  LS.set('current', comp().id);
  bind();
  await loadChat();
  lastReply = '';
  announce(`Now with ${comp().name}, ${comp().age}. ${comp().personality.split('.')[0]}.${was ? ' The unfinished reply was cancelled.' : ''}`);
}

/* ---------------- tabs ---------------- */
const TABS = ['chat', 'room', 'call', 'info'];
const ALIAS = { voice: 'call', video: 'call' };
function activeTab() { return (TABS.find(t => $('#tab-' + t).getAttribute('aria-selected') === 'true')) || 'chat'; }
function showTab(name, opts = {}) {
  name = ALIAS[name] || name;
  if (!TABS.includes(name)) name = 'chat';
  const prev = activeTab();
  if (prev !== name && !$('#notice').hidden && showTab.ready) $('#notice').hidden = true; // the notice is shown once
  TABS.forEach(t => {
    const on = t === name;
    const tb = $('#tab-' + t);
    tb.setAttribute('aria-selected', String(on)); tb.tabIndex = on ? 0 : -1;
    $('#panel-' + t).hidden = !on;
  });
  closeMenu();
  $('#chat-menu-btn').hidden = name !== 'chat';
  const rv = $('#room-video'), cv = $('#call-video');
  if (name !== 'room') pauseV(rv);
  if (name !== 'call') { pauseV(cv); stopCam(); }
  if (prev !== name) stopListening(); // never keep the mic open on another screen
  if (name === 'room') setTimeout(() => startStage(rv), 60);
  if (name === 'call') { syncCallMode(); setTimeout(() => startStage(cv), 60); }
  if (name === 'chat' && stickBottom) toBottom();
  syncRoomPlay();
  if (opts.focusTab) $('#tab-' + name).focus();
  else if (opts.focusPanel) focusPanel(name);
  if (location.hash !== '#' + name) { try { window.history.replaceState(null, '', '#' + name); } catch {} }
}
function focusPanel(name) {
  const target = { chat: '#chat-title', room: '#room-about', call: '#call-talk', info: '#info-title' }[name];
  const el = target && $(target);
  if (el) el.focus({ preventScroll: true });
}

/* ---------------- sheets + menu ---------------- */
const openers = new WeakMap();
function openSheet(dlg, opener) {
  openers.set(dlg, opener || document.activeElement);
  if (!dlg.open) dlg.showModal();
  const h = dlg.querySelector('h2'); if (h) h.focus({ preventScroll: true });
}
function closeSheet(dlg) { if (dlg.open) dlg.close(); }
function restoreFocus(dlg) { const o = openers.get(dlg); if (o && o.isConnected && !o.closest('[hidden]')) o.focus({ preventScroll: true }); }
function closeMenu() { const m = $('#chat-menu'); if (!m.hidden) { m.hidden = true; $('#chat-menu-btn').setAttribute('aria-expanded', 'false'); } }

/* ---------------- call ---------------- */
function syncCallMode() {
  const b = $('#call-mode'); b.setAttribute('aria-pressed', String(callVideoOn));
  $('#call-video').hidden = !callVideoOn; $('#call-still').hidden = callVideoOn;
}
function hangUp() {
  stopListening(); stopSpeaking(); stopCam(); pauseV($('#call-video'));
  $('#captions').textContent = ''; $('#call-status').textContent = '';
  showTab('chat', { focusPanel: true });
  announce('Call ended.');
}
let camStream = null;
async function toggleCam() {
  const b = $('#cam-toggle');
  if (camStream) { stopCam(); announce('Camera off.'); return; }
  if (!navigator.mediaDevices?.getUserMedia) { announce('Camera is not available here.'); return; }
  try {
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    if (activeTab() !== 'call') { stopCam(); return; }
    const sv = $('#self-video'); sv.srcObject = camStream; sv.hidden = false; sv.play().catch(() => {});
    b.setAttribute('aria-pressed', 'true');
    announce('Your camera preview is on. It is only shown on this screen, never recorded or sent.');
  } catch (e) { announce('Camera permission was not given.'); }
}
function stopCam() {
  if (camStream) camStream.getTracks().forEach(t => t.stop());
  camStream = null;
  const sv = $('#self-video'); if (sv) { sv.srcObject = null; sv.hidden = true; }
  const b = $('#cam-toggle'); if (b) b.setAttribute('aria-pressed', 'false');
}

/* ---------------- settings ---------------- */
let draft = Object.assign({}, settings); // unsaved per-engine model names while the sheet is open
function ollamaKey(e) { return e === 'ollama_unc' ? 'ollamaUncModel' : 'ollamaModel'; }
function showEngineFields() {
  const e = $('#engine').value;
  $('#fs-ollama').hidden = !(e === 'ollama' || e === 'ollama_unc');
  $('#fs-openrouter').hidden = e !== 'openrouter';
  $('#fs-openai').hidden = e !== 'openai';
  $('#ollama-nothink').closest('.check').hidden = e !== 'ollama';
  $('#engine-help').textContent = ENGINE_HELP[e] || '';
}
function fillSettings() {
  draft = Object.assign({}, settings);
  $('#engine').value = settings.engine; $('#engine').dataset.prev = settings.engine;
  $('#ollama-url').value = settings.ollamaUrl; $('#ollama-model').value = settings[ollamaKey(settings.engine)]; const pk=$('#ollama-picker'); if(pk)pk.value=$('#ollama-model').value; $('#ollama-nothink').checked = settings.ollamaNoThink;
  $('#or-model').value = settings.orModel; $('#or-key').value = settings.orKey;
  $('#oa-url').value = settings.oaUrl; $('#oa-model').value = settings.oaModel; $('#oa-key').value = settings.oaKey;
  $('#me-name').value = profile.name; $('#me-facts').value = profile.facts.join('\n');
  $('#opt-speak').checked = settings.speak; $('#opt-speak-chat').checked = !!settings.speakChat; $('#voice-test-result').textContent = ''; $('#opt-motion').checked = reduceMotion();
  $('#fs-adult').disabled = !ageOk();
  $('#opt-adult').checked = adultOn(); $('#adult-confirm').checked = false; $('#adult-confirm-wrap').hidden = true; $('#adult-error').textContent = '';
  $('#test-result').textContent = '';
  $('#advanced').open = settings.engine !== 'offline';
  showEngineFields();
  probeOllama();
}
function onEngineChange() {
  const sel = $('#engine'), prev = sel.dataset.prev, next = sel.value;
  if (prev === 'ollama' || prev === 'ollama_unc') draft[ollamaKey(prev)] = $('#ollama-model').value.trim() || DEFAULT_SETTINGS[ollamaKey(prev)];
  if (next === 'ollama' || next === 'ollama_unc'){ $('#ollama-model').value = draft[ollamaKey(next)]; const pk=$('#ollama-picker'); if(pk)pk.value=$('#ollama-model').value; }
  sel.dataset.prev = next;
  showEngineFields();
}
function readSettings() {
  settings.engine = ENGINES.includes($('#engine').value) ? $('#engine').value : 'offline';
  settings.ollamaUrl = normalizeOllamaUrl($('#ollama-url').value) || DEFAULT_SETTINGS.ollamaUrl;
  settings.ollamaModel = draft.ollamaModel; settings.ollamaUncModel = draft.ollamaUncModel;
  if (settings.engine === 'ollama' || settings.engine === 'ollama_unc') settings[ollamaKey(settings.engine)] = $('#ollama-model').value.trim() || DEFAULT_SETTINGS[ollamaKey(settings.engine)];
  settings.ollamaNoThink = $('#ollama-nothink').checked;
  settings.orModel = $('#or-model').value.trim() || DEFAULT_SETTINGS.orModel;
  settings.orKey = $('#or-key').value.trim();
  settings.oaUrl = $('#oa-url').value.trim() || DEFAULT_SETTINGS.oaUrl;
  settings.oaModel = $('#oa-model').value.trim() || DEFAULT_SETTINGS.oaModel;
  settings.oaKey = $('#oa-key').value.trim();
  settings.speak = $('#opt-speak').checked;
  settings.speakChat = $('#opt-speak-chat').checked;
  settings.reduceMotion = $('#opt-motion').checked;
  settings.adultV = 1; // from now on the saved mature-mode choice is the user's own
  profile.name = $('#me-name').value.trim();
  profile.facts = $('#me-facts').value.split('\n').map(s => s.trim()).filter(Boolean).filter(f => !checkContent(f, true)).slice(0, 30);
}
function saveSettings() {
  // mature mode: needs the 18+ gate, and an extra confirm when turning it on
  const want = $('#opt-adult').checked;
  if (want && !settings.adult) {
    if (!ageOk()) { $('#adult-error').textContent = 'Confirm your age at the 18+ gate first.'; return false; }
    if (!$('#adult-confirm').checked) {
      $('#adult-confirm-wrap').hidden = false;
      $('#adult-error').textContent = 'To turn on mature mode, tick "I am 18+ and want mature content", or untick mature mode.';
      $('#adult-confirm').focus(); return false;
    }
  }
  const was = adultOn();
  readSettings();
  settings.adult = want && ageOk();
  LS.set('settings', settings); LS.set('profile', profile);
  bind(); renderLog();
  const modeMsg = adultOn() !== was ? (adultOn() ? ' Mature mode is on.' : ' Mature mode is off.') : '';
  probeOllama();
  announce('Settings saved. Engine: ' + engineLabel() + '.' + modeMsg + (adultOn() && activeEngine() === 'offline' ? ' The built-in offline engine stays non-explicit; pick an AI engine for mature mode.' : ''));
  return true;
}

/* ---------------- 18+ gate ---------------- */
function gate() {
  const ok = LS.get('age_ok', null);
  if (ok && ok.v === 1) return Promise.resolve(false);
  const g = $('#gate'); g.hidden = false;
  const others = [$('#app')];
  others.forEach(el => { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); });
  const dob = $('#gate-dob');
  dob.max = new Date().toISOString().slice(0, 10);
  setTimeout(() => dob.focus({ preventScroll: true }), 50);
  return new Promise(res => {
    $('#gate-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#gate-error'); err.textContent = '';
      const v = dob.value;
      if (!v) { err.textContent = 'Please enter your date of birth.'; dob.focus(); return; }
      const d = new Date(v + 'T00:00:00'); const now = new Date();
      let age = now.getFullYear() - d.getFullYear();
      const m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
      if (isNaN(age) || age > 120 || d > now) { err.textContent = 'Please check the date.'; dob.focus(); return; }
      if (age < 18) { err.textContent = 'Sorry, Factory Companions is for adults 18 and over.'; return; }
      if (!$('#gate-check').checked) { err.textContent = 'Please tick the box to confirm.'; $('#gate-check').focus(); return; }
      LS.set('age_ok', { v: 1, at: new Date().toISOString().slice(0, 10) }); // DOB itself is not stored
      g.hidden = true;
      others.forEach(el => { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); });
      focusPanel(activeTab());
      res(true);
    });
  });
}
function showNoticeOnce() {
  if (LS.get('notice_seen', false)) return;
  LS.set('notice_seen', true);
  $('#notice').hidden = false;
}

/* ---------------- PWA: offline, lazy video caching, updates ---------------- */
let deferredPrompt = null;
function onWifi() {
  const c = navigator.connection;
  if (!c) return true;
  if (c.saveData) return false;
  if (c.type) return c.type === 'wifi' || c.type === 'ethernet';
  return c.effectiveType === '4g';
}
function cacheMedia(urls, done) {
  if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) { done && done({ ok: false }); return; }
  const ch = new MessageChannel();
  ch.port1.onmessage = (e) => done && done(e.data);
  navigator.serviceWorker.controller.postMessage({ type: 'cache-media', urls }, [ch.port2]);
}
let prefetched = new Set();
function prefetchNext() {
  if (!onWifi()) return;
  const next = COMPANIONS[(current + 1) % COMPANIONS.length];
  const urls = [media(comp(), vext()), media(next, vext()), media(next, 'jpg')].filter(u => !prefetched.has(u));
  if (!urls.length) return;
  urls.forEach(u => prefetched.add(u));
  cacheMedia(urls);
}
function cacheAllVideos() {
  const st = $('#offline-status');
  st.textContent = 'Saving videos for offline…';
  cacheMedia(COMPANIONS.flatMap(c => [media(c, vext()), media(c, 'jpg')]), (r) => {
    st.textContent = r && r.ok ? 'All companions are saved for offline use.' : 'Some videos could not be saved. Try again when online.';
  });
}
function showUpdateToast() { $('#update-toast').hidden = false; }
function setupPWA() {
  if ('serviceWorker' in navigator) {
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) { hadController = true; return; } // first install, nothing old on screen
      showUpdateToast();
    });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) { reg.update().catch(() => {}); probeOllama(); } });
      return navigator.serviceWorker.ready;
    }).then(() => {
      $('#offline-status').textContent = 'Offline mode is ready.';
      navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'ensure-shell' });
    }).catch(() => { $('#offline-status').textContent = 'Offline mode is not available in this browser.'; });
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; $('#install-btn').hidden = false; });
  $('#install-btn').addEventListener('click', async () => {
    if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#install-btn').hidden = true;
  });
  $('#cache-btn').addEventListener('click', cacheAllVideos);
  $('#update-btn').addEventListener('click', () => location.reload());
}

/* ---------------- fit the screen, and ride above the keyboard ---------------- */
let baseH = 0, baseW = 0;
function fitViewport() {
  const vv = window.visualViewport;
  const h = Math.round(vv ? vv.height : window.innerHeight);
  const w = window.innerWidth;
  if (w !== baseW) { baseW = w; baseH = h; }
  baseH = Math.max(baseH, h);
  const app = $('#app');
  app.style.setProperty('--app-h', h + 'px');
  app.style.top = (vv ? Math.max(0, Math.round(vv.offsetTop)) : 0) + 'px';
  const typing = document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && !document.activeElement.closest('dialog');
  document.documentElement.classList.toggle('kb', !!typing && h < baseH * 0.8);
  if (stickBottom && activeTab() === 'chat') toBottom();
}
function autoGrow(t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 4, 120) + 'px'; }

/* ---------------- wire up ---------------- */
function wire() {
  TABS.forEach((t, i) => {
    const b = $('#tab-' + t);
    b.addEventListener('click', () => showTab(t));
    b.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % TABS.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + TABS.length) % TABS.length;
      if (e.key === 'Home') j = 0; if (e.key === 'End') j = TABS.length - 1;
      if (j != null) { e.preventDefault(); showTab(TABS[j], { focusTab: true }); }
    });
  });
  $$('[data-act=prev]').forEach(b => b.addEventListener('click', () => select(current - 1)));
  $$('[data-act=next]').forEach(b => b.addEventListener('click', () => select(current + 1)));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => {
    const dlg = b.closest('dialog'); if (dlg) dlg.close();
    showTab(b.dataset.goto, { focusPanel: true });
  }));
  // top bar
  $('#who-btn').addEventListener('click', (e) => openSheet($('#who-sheet'), e.currentTarget));
  $('#chat-menu-btn').addEventListener('click', () => {
    const m = $('#chat-menu'), open = m.hidden;
    m.hidden = !open; $('#chat-menu-btn').setAttribute('aria-expanded', String(open));
    if (open) m.querySelector('button').focus();
  });
  $('#chat-menu').addEventListener('keydown', (e) => {
    const items = $$('#chat-menu button'), i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { closeMenu(); $('#chat-menu-btn').focus(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#chat-menu, #chat-menu-btn')) closeMenu(); });
  $('#chat-about').addEventListener('click', () => { closeMenu(); openSheet($('#about-sheet'), $('#chat-menu-btn')); });
  $('#notice-close').addEventListener('click', () => { $('#notice').hidden = true; focusPanel(activeTab()); });
  $$('dialog.sheet').forEach(d => {
    d.addEventListener('close', () => restoreFocus(d));
    d.addEventListener('click', (e) => { if (e.target === d && !d.classList.contains('full')) d.close(); });
    $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
  });
  // chat
  const input = $('#chat-input');
  $('#chat-form').addEventListener('submit', (e) => {
    e.preventDefault(); const t = input.value; if (!t.trim()) return;
    if (busy()) { announce(`${comp().name} is still answering. One moment.`); return; }
    input.value = ''; autoGrow(input); send(t, 'chat'); input.focus({ preventScroll: true });
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#chat-form').requestSubmit(); } });
  input.addEventListener('input', () => autoGrow(input));
  input.addEventListener('focus', () => setTimeout(fitViewport, 50));
  input.addEventListener('blur', () => setTimeout(fitViewport, 50));
  const log = $('#chat-log');
  log.addEventListener('scroll', () => { stickBottom = nearBottom(log); if (stickBottom) $('#new-pill').hidden = true; }, { passive: true });
  $('#new-pill').addEventListener('click', () => { toBottom(); const last = [...log.querySelectorAll('.msg')].pop(); if (last) { last.tabIndex = -1; last.focus({ preventScroll: true }); } });
  $('#chat-clear').addEventListener('click', async () => {
    closeMenu();
    if (!confirm(`Clear your chat with ${comp().name}? This cannot be undone.`)) return;
    cancelPending(); stopSpeaking();
    history = []; await DB.set(comp().id, history); await loadChat(); announce('Chat cleared.');
    $('#chat-input').focus({ preventScroll: true });
  });
  // room
  $('#room-play').addEventListener('click', () => {
    const v = $('#room-video');
    if (v.dataset.want === '1') { roomUserPaused = true; pauseV(v); }
    else { roomUserPaused = false; setVideo(v, comp()); playV(v); }
    syncRoomPlay();
  });
  $('#room-about').addEventListener('click', (e) => openSheet($('#about-sheet'), e.currentTarget));
  keepPlaying($('#room-video')); keepPlaying($('#call-video'));
  ['play', 'pause'].forEach(ev => $('#room-video').addEventListener(ev, syncRoomPlay));
  const stage = $('#room-stage'); let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.target.closest('button, .strip') ? null : e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) select(current + (dx < 0 ? 1 : -1)); });
  document.addEventListener('keydown', e => {
    if (activeTab() !== 'room' || document.querySelector('dialog[open]') || ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || document.activeElement?.getAttribute('role') === 'tab') return;
    if (e.key === 'ArrowRight') select(current + 1); if (e.key === 'ArrowLeft') select(current - 1);
  });
  // call
  $('#call-talk').addEventListener('click', () => { unlockSpeech(); startTalk(); });
  $('#call-mute').addEventListener('click', () => {
    callMuted = !callMuted;
    if (callMuted) { stopSpeaking(); stageVideos().forEach(v => { if (v.dataset.greet === '1') endGreeting(v); }); }
    applySound(); announce(callMuted ? `${comp().name} is muted. Replies show as captions.` : `${comp().name} is unmuted.`);
  });
  $('#call-hang').addEventListener('click', hangUp);
  $('#call-mode').addEventListener('click', () => {
    callVideoOn = !callVideoOn; LS.set('call_video', callVideoOn); syncCallMode();
    if (callVideoOn) startStage($('#call-video')); else pauseV($('#call-video'));
    announce(callVideoOn ? 'Video on.' : 'Voice only. Video off to save data.');
  });
  $('#cam-toggle').addEventListener('click', toggleCam);
  $('#call-repeat').addEventListener('click', () => { unlockSpeech(); if (lastReply) speak(lastReply); else announce('No reply yet.'); });
  $('#call-form').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#call-input'); const t = i.value; if (!t.trim()) return; if (busy()) { announce(`${comp().name} is still answering.`); return; } i.value = ''; unlockSpeech(); send(t, 'call'); });
  const sup = [];
  if (!SR) sup.push('Speech recognition is not supported in this browser, so type instead.');
  if (!TTS) sup.push('Reading aloud is not supported in this browser.');
  if (sup.length) $('#call-status').textContent = sup.join(' ');
  if (TTS) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch {} }
  // first tap anywhere: unlock speech for Android, and bring back video sound if it was left on
  const firstGesture = (e) => {
    document.removeEventListener('pointerdown', firstGesture, true); document.removeEventListener('keydown', firstGesture, true); document.removeEventListener('click', firstGesture, true);
    unlockSpeech();
    if (LS.get('sound', false) && !soundOn && !(e.target && e.target.closest && e.target.closest('.sound-btn'))) setSound(true, false);
  };
  ['pointerdown', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, firstGesture, true));
  $$('.sound-btn').forEach(b => b.addEventListener('click', toggleSound));
  $('#voice-test').addEventListener('click', async (e) => {
    const b = e.currentTarget, out = $('#voice-test-result');
    if (b.dataset.busy) return; // debounce: one test at a time
    b.dataset.busy = '1'; b.setAttribute('aria-disabled', 'true');
    unlockSpeech();
    try {
      if (!TTS) { out.textContent = 'Reading aloud is not available in this browser.'; return; }
      out.textContent = 'Speaking a test line…';
      const ok = await speak(`Hi, I'm ${comp().name}. This is how I sound when I read replies aloud.`);
      out.textContent = ok ? 'Voice test finished. If you heard nothing, check your media volume and Text-to-speech settings.' : 'The voice test did not play. Check your media volume and the Text-to-speech engine in phone settings.';
    } finally { delete b.dataset.busy; b.removeAttribute('aria-disabled'); }
  });
  // settings
  const dlg = $('#settings');
  $('#settings-btn').addEventListener('click', (e) => { fillSettings(); openSheet(dlg, e.currentTarget); });
  $('#settings-close').addEventListener('click', () => dlg.close());
  $('#settings-x').addEventListener('click', () => dlg.close());
  $('#settings-save').addEventListener('click', () => { if (saveSettings()) dlg.close(); });
  $('#settings-form').addEventListener('submit', (e) => e.preventDefault()); // Enter in a field never closes or saves by surprise
  $('#engine').addEventListener('change', onEngineChange); const pk=$('#ollama-picker'); if(pk)pk.addEventListener('change',()=>{ $('#ollama-model').value=pk.value; if(/dolphin|wizard|abliterated|hermes3|companion/.test(pk.value)&&$('#engine').value==='ollama'){ $('#engine').value='ollama_unc'; onEngineChange(); $('#ollama-model').value=pk.value; } });
  $('#conn-line').addEventListener('click', () => probeOllama());
  const cc=$('#conn-copy'); if(cc)cc.addEventListener('click', async()=>{ const cmd=cc.dataset.cmd||''; if(!cmd)return;
    try{ await navigator.clipboard.writeText(cmd); cc.textContent='Copied — paste in Termux'; }
    catch{ cc.textContent=cmd; }
    setTimeout(()=>probeOllama(),1500); });
  const lm=$('#local-mode'); if(lm)lm.addEventListener('click', async()=>{ const cmd='curl -fsSL https://raw.githubusercontent.com/creativefactoryops-yules/factory-companions/main/tools/local_bridge.py | python3 -';
    try{ await navigator.clipboard.writeText(cmd); lm.dataset.copied='1'; lm.textContent='Copied — paste in Termux, then open http://localhost:8787'; }
    catch{ lm.textContent=cmd; } });
  $('#opt-adult').addEventListener('change', () => {
    const need = $('#opt-adult').checked && !settings.adult;
    $('#adult-confirm-wrap').hidden = !need; $('#adult-confirm').checked = false; $('#adult-error').textContent = '';
  });
  $('#test-engine').addEventListener('click', async () => {
    const out = $('#test-result'); const prev = Object.assign({}, settings), prevProfile = JSON.parse(JSON.stringify(profile));
    readSettings();
    if (settings.engine === 'offline') { out.textContent = 'Built-in engine works offline. Nothing to test.'; Object.assign(settings, prev); profile = prevProfile; return; }
    out.textContent = 'Testing…';
    try { const r = await chatCompletion(comp(), [{ role: 'user', text: 'Say hello in five words.' }]); out.textContent = 'It works. Reply: ' + r; }
    catch (e) { out.textContent = 'No answer. ' + (e.friendly || 'Check the address, model and key') + '.'; }
    Object.assign(settings, prev); profile = prevProfile;
  });
  $('#wipe').addEventListener('click', async () => {
    if (!confirm('Delete all chats, your name, facts, settings and the age confirmation from this phone? This cannot be undone.')) return;
    await DB.clearAll(); Object.keys(localStorage).filter(k => k.startsWith('fc_')).forEach(k => localStorage.removeItem(k));
    if ('caches' in window) { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('fcv2-')).map(k => caches.delete(k))); }
    location.reload();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopCam(); stopListening(); stageVideos().forEach(v => v.pause()); }
    else stageVideos().forEach(v => { if (v.dataset.want === '1' && panelOpen(v) && !holds.size) v.play().catch(() => {}); });
  });
  if (window.visualViewport) { visualViewport.addEventListener('resize', fitViewport); visualViewport.addEventListener('scroll', fitViewport); }
  window.addEventListener('resize', fitViewport);
}

async function init() {
  $('#ver').textContent = VERSION;
  soundOn = false; // sound needs a tap first (browser rule); the saved choice comes back on the first tap
  buildPickers(); wire(); fitViewport();
  const h = location.hash.slice(1);
  showTab(TABS.includes(h) || ALIAS[h] ? h : 'chat');
  bind();
  renderConn();
  probeOllama(); // auto-connect: no user action needed; runs alongside the 18+ gate
  await loadChat();
  setupPWA();
  const fresh = await gate();
  applyAdultDefault();
  showNoticeOnce(); showTab.ready = true;
  if (fresh) focusPanel(activeTab());
}
init();
