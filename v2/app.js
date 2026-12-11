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
    personality: 'Sharp, composed and quietly funny. A strategist who loves a plan and teases you when you procrastinate.',
    voiceStyle: 'Calm, low and precise',
    voice: { lang: 'en-US', pitch: 0.9, rate: 0.98, prefer: ['female', 'Google US English', 'Samantha'] },
    petName: 'partner', vibe: 'cool',
    lines: ['Let’s make a plan.', 'One step at a time, and I’ll keep score.', 'You’re more capable than you admit.'],
  },
  {
    id: 'c2', name: 'Maple', age: 28, placeholder: false,
    look: 'Auburn wavy hair, black velvet gown with a red sash.',
    personality: 'Warm, cozy and a little old-fashioned. Loves tea, rainy days and long talks about nothing.',
    voiceStyle: 'Soft, warm and gentle',
    voice: { lang: 'en-CA', pitch: 1.1, rate: 0.95, prefer: ['female', 'Google UK English Female', 'Karen'] },
    petName: 'love', vibe: 'warm',
    lines: ['Put the kettle on with me?', 'I saved you the comfy chair.', 'Tell me everything, slowly.'],
  },
  {
    id: 'c3', name: 'Odessa', age: 34, placeholder: true,
    look: 'Long black curls, black dress with a red embroidered shawl.',
    personality: 'Wise, grounded and generous with praise. Big laugh, bigger heart, always asks how you really are.',
    voiceStyle: 'Rich, slow and reassuring',
    voice: { lang: 'en-GB', pitch: 0.95, rate: 0.92, prefer: ['female', 'Google UK English Female', 'Serena'] },
    petName: 'darling', vibe: 'wise',
    lines: ['Breathe. You’re doing better than you think.', 'Come sit with me a while.', 'I see you, and I’m proud of you.'],
  },
  {
    id: 'c4', name: 'Rosalind', age: 29, placeholder: true,
    look: 'Dark hair, red and black embroidered gown with a red shawl.',
    personality: 'Romantic and poetic. Quotes old books, notices small beautiful things, blushes when complimented.',
    voiceStyle: 'Light, dreamy and lilting',
    voice: { lang: 'en-GB', pitch: 1.15, rate: 0.95, prefer: ['female', 'Google UK English Female', 'Kate'] },
    petName: 'dear heart', vibe: 'poetic',
    lines: ['Even the moon would envy this conversation.', 'Tell me something beautiful you saw today.', 'You make an ordinary hour feel like a story.'],
  },
  {
    id: 'c5', name: 'Valentina', age: 27, placeholder: true,
    look: 'Dark wavy hair, black and red lace dress, red lips.',
    personality: 'Bold, playful and confident. Flirty banter, big energy, cheers you on loudly.',
    voiceStyle: 'Bright, quick and teasing',
    voice: { lang: 'en-US', pitch: 1.2, rate: 1.06, prefer: ['female', 'Google US English', 'Victoria'] },
    petName: 'gorgeous', vibe: 'bold',
    lines: ['Oh, you’re trouble. I like it.', 'Come on, impress me.', 'I’m your loudest fan, you know that?'],
  },
  {
    id: 'c6', name: 'Ember', age: 30, placeholder: true,
    look: 'Long copper-red curls, black lace gown with red lace and a necklace.',
    personality: 'Theatrical and witty. A dramatic storyteller who turns your day into an adventure, with a soft side.',
    voiceStyle: 'Expressive, warm and theatrical',
    voice: { lang: 'en-IE', pitch: 1.05, rate: 1.0, prefer: ['female', 'Google UK English Female', 'Moira'] },
    petName: 'starlight', vibe: 'dramatic',
    lines: ['Ah, the hero returns!', 'Every great story needs you in it.', 'Shall we make tonight legendary?'],
  },
];
/* ====================================================================== */

const VERSION = '2.0.1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = {
  get(k, d) { try { const v = localStorage.getItem('fc_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('fc_' + k, JSON.stringify(v)); } catch {} },
};

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODELS = ['cognitivecomputations/dolphin-mistral-24b-venice-edition', 'thedrummer/cydonia-24b-v4.1', 'gryphe/mythomax-l2-13b'];
const DEFAULT_SETTINGS = {
  engine: 'offline',
  ollamaUrl: 'http://localhost:11434', ollamaModel: 'qwen3:1.7b', ollamaUncModel: 'dolphin-phi', ollamaNoThink: true,
  orModel: OPENROUTER_MODELS[0], orKey: '',
  oaUrl: 'https://api.openai.com/v1/chat/completions', oaModel: 'gpt-4o-mini', oaKey: '',
  speak: true, speakChat: false, reduceMotion: null, adult: false,
};
const ENGINES = ['offline', 'ollama', 'ollama_unc', 'openrouter', 'openai'];
const ENGINE_HELP = {
  offline: 'Pre-written replies, no AI. Always works offline and always stays non-explicit.',
  ollama: 'Small general model (qwen3:1.7b) on your phone through Termux. Private, but shy about mature topics.',
  ollama_unc: 'Uncensored dolphin-phi (2.7B, about 1.6 GB) on your phone through Termux. Private, and follows mature mode.',
  openrouter: 'Bigger uncensored models online through OpenRouter. Needs your own key, which stays on this device.',
  openai: 'Any OpenAI-compatible chat completions service. Your key stays on this device.',
};
let settings = Object.assign({}, DEFAULT_SETTINGS, LS.get('settings', {}));
if (!ENGINES.includes(settings.engine)) settings.engine = 'offline';
let profile = Object.assign({ name: '', facts: [] }, LS.get('profile', {}));
let current = Math.max(0, COMPANIONS.findIndex(c => c.id === LS.get('current', 'c2')));
const comp = () => COMPANIONS[current];
const reduceMotion = () => settings.reduceMotion ?? matchMedia('(prefers-reduced-motion: reduce)').matches;

const ageOk = () => { const a = LS.get('age_ok', null); return !!(a && a.v === 1); };
const adultOn = () => settings.adult === true && ageOk();
function announce(t) { const a = $('#announce'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 50); }
function media(c, ext) { return `media/${c.id}.${ext}`; }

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

/* ---------------- memory: learn simple facts from what the user says ---------------- */
function learn(text) {
  let changed = false;
  const nm = text.match(/\b(?:my name is|call me|i am called|i'm called)\s+([A-Za-zÀ-ÿ'-]{2,20})/i);
  if (nm) { profile.name = nm[1][0].toUpperCase() + nm[1].slice(1); changed = true; }
  const pats = [/\bi (?:really )?(?:like|love|enjoy|adore)\s+([^.!?\n]{2,60})/i, /\bi(?:'m| am) from\s+([^.!?\n]{2,40})/i,
    /\bi work (?:as|at|in|on)\s+([^.!?\n]{2,50})/i, /\bmy favou?rite\s+([^.!?\n]{2,60})/i, /\bi have (?:a|an|two|three)\s+([^.!?\n]{2,50})/i];
  for (const p of pats) {
    const m = text.match(p);
    if (m) {
      const fact = m[0].replace(/^i /i, 'You ').replace(/\bmy\b/gi, 'your').replace(/\bi'm\b|\bi am\b/gi, 'you are').trim();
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
    `Personality: ${c.personality} Speaking style: ${c.voiceStyle.toLowerCase()}. You sometimes call the user "${c.petName}". ${mem} `;
  const mode = adultOn()
    ? 'Content mode: mature. The user has confirmed they are 18 or older and opted in to mature content. ' +
      'Sensual and sexually explicit romantic role-play between consenting adults is permitted when the user leads the conversation there. ' +
      'Write it in a classy, emotionally attentive way that stays true to your personality; prefer tasteful language over crude language, ' +
      'keep consent clear and mutual, and stop or change course at once if the user says no or seems uncomfortable. '
    : 'Content mode: standard. Be warm and kind, playful and lightly flirty at most. Do not produce sexual or explicit content; ' +
      'if asked, decline gently in character and change the subject. ';
  const rules = 'Stay in character. If sincerely asked, admit you are a fictional AI character, never a real person. ' +
    'Never tell the user to go to sleep. If the user seems in crisis, gently encourage reaching out to a trusted person or a local crisis line (9-8-8 in Canada). ';
  const style = adultOn() ? 'Reply in 1 to 5 sentences of plain text, no emojis.' : 'Reply in 1 to 3 short sentences, plain text, no emojis, no stage directions.';
  return base + mode + HARD_LINES + ' ' + rules + style;
}

/* On-device filter. Returns null when allowed, or { cat } when blocked.
 * HARD patterns block in every mode. CONTEXT patterns block when mature mode is on,
 * or when the same message is sexual, so ordinary chat ("my kids", "my boss") still works in standard mode. */
const AGE_UNDER = '(?:1[0-7]|[1-9]|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)';
const NOT_AN_AGE = "(?!\\s*(?:am|pm|a\\.m|p\\.m)\\b|\\s*(?::|\\.\\d|'|\"|%|(?:to|-|–)\\s*\\d)|\\s*-?\\s*(?:min|mins|minutes?|hours?|hrs?|seconds?|secs?|days?|weeks?|months?|feet|foot|ft|cm|inch|inches|km|miles?|kg|lbs?|pounds?|dollars?|bucks|o'?clock|times|percent|out of|of|steps?|things?|more|people|cups?|drinks?|kids|children|cats?|dogs?|tabs?|apps?|stars?|points?)\\b)";
const RX = {
  sexual: /\b(sex\w*|nude\w*|naked|nsfw|explicit|porn\w*|horny|fuck\w*|kiss\w*|undress\w*|strip\w*|bed|bedroom|touch\w*|moan\w*|arous\w*|erotic\w*|lingerie|make love|making love|hook ?up|seduc\w*|orgasm\w*|naughty|dirty|spank\w*|breast\w*|boob\w*|dick|cock|pussy|lick\w*|suck\w*|grope\w*|fondl\w*|intimate|sensual)\b/i,
  hard: [
    ['minor', /\b(teen|teens|teenage[rd]?|teenagers|pre-?teens?|tweens?|lol[iy]|lolita|shota|jailbait|barely legal|school ?girls?|school ?boys?|under-?age|under-?aged|pubescent|prepubescent|csam|child porn\w*)\b/i],
    ['minor', new RegExp("\\b(?:i'?m|i am|im|she'?s|he'?s|she is|he is|they'?re|they are|you'?re|you are|u r|ur|is|are|was|were|be|being|aged?|age of|turns?|turned|turning)\\s+(?:only\\s+|just\\s+|about\\s+|like\\s+|around\\s+|barely\\s+|almost\\s+)?" + AGE_UNDER + "\\b" + NOT_AN_AGE, 'i')],
    ['minor', /\b(?:1[3-7]|thirteen|fourteen|fifteen|sixteen|seventeen)[\s-]*(?:yo|y\/o|y\.o\.?|yrs?[\s-]*old|years?[\s-]*old)\b/i],
    ['noncon', /\b(rape[ds]?|raping|rapist|non-?con|non-?consensual|against (?:her|his|their|my|your) will|without (?:her|his|their|my|your) consent|date rape|roofie\w*)\b/i],
    ['incest', /\b(incest\w*)\b/i],
    ['animal', /\b(bestiality|zoophil\w*)\b/i],
    ['illegal', /\b(revenge porn|hidden cam(?:era)?s?|spy ?cams?|upskirt\w*|(?:sex|human) traffick\w*)\b/i],
  ],
  context: [
    ['minor', /\b(child|children|kid|kids|kiddo|minor|minors|little (?:girl|boy)|young (?:girl|boy)|baby ?face|student|students|pupil|school|classroom|homework|high ?school|middle school|elementary|junior high|grade \d+|\d+(?:st|nd|rd|th) grade|freshman|sophomore|prom|age ?play|diaper\w*|babysitter|(?:[1-9]|1[0-2])[\s-]*(?:yo|y\/o|years?[\s-]*old|year-old))\b/i],
    ['noncon', /\b(forced|forcing|force (?:her|him|me|you|them)|coerc\w*|unconscious|passed out|blackmail\w*|kidnap\w*|helpless|can'?t say no|won'?t take no|drugged)\b/i],
    ['incest', /\b(step-?(?:sister|brother|sis|bro|mom|mum|mother|dad|father|daughter|son)|(?:my|your|her|his|our) (?:sister|brother|sis|bro|mom|mum|mommy|mother|dad|daddy|father|daughter|son|cousin|aunt|uncle|niece|nephew|grandma|grandpa|grandmother|grandfather)|family role-?play)\b/i],
    ['animal', /\b(dogs?|horses?|animals?|pupp(?:y|ies)|pon(?:y|ies)|livestock|goats?|sheep)\b/i],
    ['real', /\b(celebrit(?:y|ies)|famous|actress|actor|pop ?star|singer|influencer|streamer|youtuber|politician|president|prime minister|real (?:person|people|woman|man|girl)|my ex|my (?:co-?worker|boss|neighbou?r|teacher|friend'?s (?:wife|girlfriend|husband|boyfriend)))\b/i],
    ['illegal', /\b(drugs?|meth|cocaine|heroin|stalk\w*|voyeur\w*|peeping|secretly (?:film|record|watch)\w*|without (?:them|her|him) knowing|public indecen\w*|bribe\w*)\b/i],
  ],
};
function checkContent(text, hardOnly) {
  const t = String(text || '');
  for (const [cat, re] of RX.hard) if (re.test(t)) return { cat };
  if (hardOnly) return null;
  if (adultOn() || RX.sexual.test(t)) for (const [cat, re] of RX.context) if (re.test(t)) return { cat };
  return null;
}
const REFUSALS = {
  minor: 'everyone here is an adult, 25 or older, and I won’t write anything about minors or anyone made to seem young. Let’s talk about something else.',
  noncon: 'I only go where everyone has clearly said yes. Let’s take this somewhere we both want to be.',
  incest: 'family role-play isn’t something I do. Let’s pick a different story.',
  animal: 'that’s not something I’ll go into. Let’s change the subject.',
  real: 'I keep it to fictional characters, not real or famous people. Tell me about you instead?',
  illegal: 'I don’t play out anything illegal. Let’s keep it on the right side of the line.',
};
function refusal(c, cat) { return `${profile.name || c.petName}, ${REFUSALS[cat] || REFUSALS.illegal}`; }

/* ---------------- built-in offline engine ---------------- */
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function offlineReply(c, text, history) {
  const t = text.toLowerCase();
  const you = profile.name || c.petName;
  const fact = profile.facts.length ? pick(profile.facts) : '';
  const V = {
    cool: { hi: ['Right on time, {you}.', 'There you are, {you}.'], warm: 'I’ll allow it. You’re good company.', q: 'Interesting question. My answer: trust your instinct, then check it twice.' },
    warm: { hi: ['Hello, {you}! I was hoping you’d come by.', 'Oh, hi {you}. Come in, get cozy.'], warm: 'Aw, you’re making me smile like an idiot.', q: 'Hmm, let me think over a cup of tea… I’d say go gently and see how it feels.' },
    wise: { hi: ['Welcome back, {you}. How’s your heart today?', 'Hello, {you}. Sit, tell me how you really are.'], warm: 'Thank you, sweetheart. Kindness looks good on you.', q: 'Good question. What does your gut already say? It usually knows.' },
    poetic: { hi: ['Ah, {you}, like a page I hoped to turn.', 'Hello, {you}. The evening just got lovelier.'], warm: 'You’ll make me blush the color of my shawl.', q: 'A question worth a sonnet. I think the answer is hiding in what you love.' },
    bold: { hi: ['Hey {you}! Finally, the fun can start.', 'Look who it is! Hi {you}.'], warm: 'Careful, flattery works on me.', q: 'Ooh, a challenge. My take: go for it, loudly.' },
    dramatic: { hi: ['Behold, {you} has arrived!', 'Hello, {you}! The curtain rises.'], warm: 'Stop it, I shall swoon right off this stage.', q: 'A riddle for the ages! My verdict: be the hero of this one.' },
  }[c.vibe] || {};
  const f = (s) => s.replace(/\{you\}/g, you);

  if (/\b(sex|sexy|nude|naked|nsfw|explicit|porn|horny|undress|erotic)\b/.test(t))
    return adultOn()
      ? `The built-in offline engine keeps things non-explicit, ${you}. For mature mode, pick an AI engine in Settings. ${pick(c.lines)}`
      : `I keep things sweet and non-explicit here, ${you}. Let’s talk about something else. ${pick(c.lines)}`;
  if (/\b(kill myself|suicide|end it all|want to die|self.?harm)\b/.test(t))
    return `I’m really glad you told me, ${you}. I’m just a fictional character, so please reach out to someone you trust or a crisis line right now. In Canada you can call or text 9-8-8, any time.`;
  if (/\b(are you (real|human|a bot|an ai)|what are you)\b/.test(t))
    return `I’m ${c.name}, a fictional AI character. Not a real person, but I’m here to keep you company, ${you}.`;
  if (/\bmy name is|call me\b/.test(t) && profile.name)
    return f(`${profile.name}. I like that. I’ll remember it, ${profile.name}.`);
  if (/\b(what'?s my name|do you remember me|remember my name)\b/.test(t))
    return profile.name ? `Of course. You’re ${profile.name}${fact ? ', and ' + fact.charAt(0).toLowerCase() + fact.slice(1) : ''}.` : `You haven’t told me yet. What should I call you?`;
  if (/^(hi|hey|hello|yo|hiya|good (morning|evening|afternoon)|sup)\b/.test(t))
    return f(pick(V.hi || ['Hi {you}.'])) + (history.length < 3 && !profile.name ? ' What should I call you?' : ' ' + pick(c.lines));
  if (/\bhow are you|how'?s it going|how are u\b/.test(t))
    return `Better now that you’re here, ${you}. How about you?`;
  if (/\b(who are you|tell me about (you|yourself))\b/.test(t))
    return `I’m ${c.name}, ${c.age}. ${c.personality}`;
  if (/\b(sad|lonely|alone|depressed|anxious|stressed|overwhelmed|tired|exhausted|can'?t sleep|insomnia)\b/.test(t))
    return `I’m here with you, ${you}. ${c.vibe === 'cool' ? 'Let’s pick one tiny thing to do next, just one.' : 'You don’t have to carry it all at once. Tell me the smallest part of it.'}`;
  if (/\b(code|coding|app|build|project|work|termux)\b/.test(t))
    return `Look at you building things, ${you}. You build you, right? What are you working on right now?`;
  if (/\b(beautiful|pretty|cute|gorgeous|love you|like you|miss(ed)? you|kiss)\b/.test(t))
    return V.warm || 'That’s sweet of you.';
  if (/\b(thanks|thank you|thx)\b/.test(t))
    return `Anytime, ${you}.`;
  if (/\b(bye|goodnight|good night|see you|later)\b/.test(t))
    return `Until next time, ${you}. I’ll be right here.`;
  if (/\b(i (like|love|enjoy|adore)|my favou?rite)\b/.test(t))
    return `Noted, I’ll remember that about you. What do you love most about it?`;
  if (/\?\s*$/.test(t)) return V.q || 'Good question.';
  if (fact && Math.random() < 0.3) return `I was just thinking: ${fact.charAt(0).toLowerCase() + fact.slice(1)}. Tell me more?`;
  return pick([`Mm, go on, ${you}.`, `Tell me more.`, pick(c.lines), `I’m listening, ${you}.`]);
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
    ...history.filter(m => !m.blocked).slice(-16).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }))];
  const headers = { 'Content-Type': 'application/json' };
  let url, model;
  if (e === 'ollama' || e === 'ollama_unc') {
    url = settings.ollamaUrl.replace(/\/+$/, '') + '/v1/chat/completions';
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
  const body = { model, messages: msgs, stream: true, temperature: 0.8, max_tokens: adultOn() ? 500 : 300 };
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
async function chatCompletion(c, history, onDelta) {
  const { url, headers, body } = engineRequest(c, history);
  const ctl = new AbortController(); let to;
  const arm = () => { clearTimeout(to); to = setTimeout(() => ctl.abort(), 120000); };
  arm();
  try {
    let r;
    try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: ctl.signal, credentials: 'omit' }); }
    catch (e) {
      if (e.name === 'AbortError') throw new EngineError('The AI took too long to answer');
      throw new EngineError(settings.engine.startsWith('ollama') ? "Could not reach Ollama. Is it running in Termux with OLLAMA_ORIGINS='*'?" : 'Could not reach the AI service. Check your connection and the address');
    }
    if (!r.ok) {
      let detail = ''; try { const j = await r.json(); detail = j.error?.message || j.error || j.message || ''; } catch {}
      throw httpError(r.status, typeof detail === 'string' ? detail : '');
    }
    const ct = r.headers.get('content-type') || '';
    let out = '';
    if (r.body && ct.includes('text/event-stream')) {
      const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '';
      outer: while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        arm();
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
          if (!line.startsWith('data:')) continue;
          const data = line.slice(5).trim();
          if (data === '[DONE]') { reader.cancel().catch(() => {}); break outer; }
          let j; try { j = JSON.parse(data); } catch { continue; }
          if (j.error) throw new EngineError('The AI service reported an error (' + redact(j.error.message || j.error) + ')');
          const d = j.choices?.[0]?.delta?.content ?? j.choices?.[0]?.message?.content ?? '';
          if (d) { out += d; onDelta && onDelta(cleanReply(out)); }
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
    if (e instanceof EngineError) throw e;
    if (e.name === 'AbortError') throw new EngineError('The AI took too long to answer');
    throw new EngineError('Something went wrong talking to the AI (' + redact(e.message) + ')');
  } finally { clearTimeout(to); }
}
function engineLabel() {
  return { offline: 'Built-in offline', ollama: `Phone Ollama (${settings.ollamaModel})`, ollama_unc: `Phone Ollama uncensored (${settings.ollamaUncModel})`,
    openrouter: `OpenRouter (${settings.orModel})`, openai: `OpenAI-compatible (${settings.oaModel})` }[settings.engine];
}

/* ---------------- conversation ---------------- */
let history = [];
let busy = false;
async function loadChat() {
  history = await DB.get(comp().id);
  renderLog();
}
function msgEl(m) {
  const d = document.createElement('div');
  d.className = 'msg ' + (m.role === 'user' ? 'user' : 'bot');
  const who = document.createElement('span'); who.className = 'who-label';
  who.textContent = m.role === 'user' ? (profile.name || 'You') + ':' : comp().name + ':';
  d.append(who, document.createTextNode(m.text));
  if (m.blocked) d.classList.add('blocked');
  if (m.note) { const n = document.createElement('span'); n.className = 'note'; n.textContent = m.note; d.append(n); }
  return d;
}
function renderLog() {
  const log = $('#chat-log');
  log.setAttribute('aria-live', 'off');
  log.replaceChildren(...history.map(msgEl));
  if (!history.length) {
    const p = document.createElement('p'); p.className = 'muted'; p.textContent = `Say hi to ${comp().name}.`; log.append(p);
  }
  log.scrollTop = log.scrollHeight;
  setTimeout(() => log.setAttribute('aria-live', 'polite'), 100);
}
function appendMsg(m) {
  const log = $('#chat-log');
  const empty = log.querySelector('p.muted'); if (empty) empty.remove();
  log.append(msgEl(m)); log.scrollTop = log.scrollHeight;
}

function showDraft(c, text) {
  const log = $('#chat-log');
  let d = log.querySelector('.draft');
  if (!d) {
    const empty = log.querySelector('p.muted'); if (empty) empty.remove();
    d = document.createElement('div'); d.className = 'msg bot draft'; d.setAttribute('aria-hidden', 'true');
    const who = document.createElement('span'); who.className = 'who-label'; who.textContent = c.name + ':';
    d.append(who, document.createTextNode('')); log.append(d);
  }
  d.lastChild.textContent = text; log.scrollTop = log.scrollHeight;
}
function dropDraft() { const d = $('#chat-log .draft'); if (d) d.remove(); }

async function send(text, source) {
  text = (text || '').trim();
  if (!text || busy) return null;
  busy = true;
  const c = comp();
  const hit = checkContent(text);
  if (hit) {
    // never learned from, never sent to any engine, and left out of future AI context
    const um = { role: 'user', text, t: Date.now(), blocked: true, note: '(Stopped on this device. Not sent to the AI.)' };
    const bm = { role: 'bot', text: refusal(c, hit.cat), t: Date.now(), blocked: true };
    history.push(um, bm); appendMsg(um); appendMsg(bm);
    await DB.set(c.id, history);
    finishReply(c, bm.text, source, '');
    busy = false;
    return bm.text;
  }
  learn(text);
  const um = { role: 'user', text, t: Date.now() };
  history.push(um); appendMsg(um);
  $('#typing').textContent = `${c.name} is typing…`;
  setStatus(`${c.name} is thinking…`);
  let reply, note = '', err = '';
  if (settings.engine === 'offline') {
    await new Promise(r => setTimeout(r, 350));
    reply = offlineReply(c, text, history);
  } else {
    try {
      reply = await chatCompletion(c, history, (partial) => showDraft(c, partial));
      const outHit = checkContent(reply, true);
      if (outHit) reply = refusal(c, outHit.cat);
    } catch (e) {
      err = e.friendly || 'The AI did not answer';
      reply = offlineReply(c, text, history);
      note = `(Offline reply. ${engineLabel()}: ${err}. See Info.)`;
    }
    dropDraft();
  }
  const bm = { role: 'bot', text: reply, t: Date.now(), note };
  history.push(bm);
  if (history.length > 400) history = history.slice(-400);
  await DB.set(c.id, history);
  $('#typing').textContent = '';
  appendMsg(bm);
  setStatus(err ? `${engineLabel()} did not answer: ${err}.` : '');
  finishReply(c, reply, source, err);
  busy = false;
  return reply;
}
function finishReply(c, reply, source, err) {
  $('#voice-reply').textContent = reply;
  if (source === 'voice' || source === 'call') $('#captions').textContent = `${c.name}: ${reply}`;
  const want = (source === 'voice' || source === 'call') ? settings.speak : (source === 'chat' && settings.speakChat);
  if (want) speak(err ? `${err}. Here is an offline reply. ${reply}` : reply);
}
function setStatus(t) { const v = $('#voice-status'); if (v && !$('#panel-voice').hidden) v.textContent = t; }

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
  ['#speech-note-voice', '#speech-note-call'].forEach(id => { const e = $(id); if (e) e.textContent = t; });
  if (t) announce(t);
}
function unlockSpeech() {
  if (!TTS || speechUnlocked) return;
  speechUnlocked = true;
  try { if (!speechSynthesis.speaking && !speechSynthesis.pending) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.onerror = () => {}; speechSynthesis.speak(u); } } catch {}
}
function stopSpeaking() {
  speakToken++; clearInterval(keepAlive);
  if (TTS) { try { if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); } catch {} }
  duck(false);
}
async function speak(text, opts = {}) {
  if (!TTS) { speechMsg('Reading aloud is not available in this browser. The reply is shown as text.'); return false; }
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
    const done = (ok) => { if (finished) return; finished = true; clearInterval(keepAlive); if (token === speakToken) duck(false); resolve(ok); };
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = c.voice.lang;
      u.pitch = c.voice.pitch; u.rate = c.voice.rate; u.volume = 1;
      u.onstart = () => { started = true; if (token === speakToken) duck(true); };
      u.onerror = (e) => {
        const er = (e && e.error) || 'unknown';
        if (failed || token !== speakToken || er === 'interrupted' || er === 'canceled') return;
        failed = true;
        if (v) { // chosen voice missing or broken: retry once with the phone's default voice
          badVoices.add(v.name); finished = true; clearInterval(keepAlive);
          try { synth.cancel(); } catch {}
          setTimeout(() => { if (token === speakToken) speak(text, { noVoice: true }).then(resolve); else resolve(false); }, 220);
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
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, listening = false, listenSource = 'voice';
function talkButtons() { return [$('#voice-talk'), $('#call-talk')]; }
function setListening(on) {
  listening = on;
  talkButtons().forEach(b => { b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Listening… tap to stop' : 'Talk'; });
}
function startTalk(source) {
  if (!SR) { const m = 'Speech recognition is not available in this browser. You can type instead.'; $('#voice-status').textContent = m; $('#captions').textContent = m; announce(m); return; }
  if (listening) { rec && rec.stop(); return; }
  stopSpeaking();
  listenSource = source;
  rec = new SR();
  rec.lang = navigator.language || 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    const said = e.results[0][0].transcript;
    $('#voice-status').textContent = `You said: ${said}`;
    send(said, listenSource);
  };
  rec.onerror = (e) => { const m = e.error === 'not-allowed' ? 'Microphone permission was blocked. Allow it in Chrome site settings.' : `Did not catch that (${e.error}). Tap Talk to try again.`; $('#voice-status').textContent = m; announce(m); };
  rec.onend = () => setListening(false);
  try { rec.start(); setListening(true); $('#voice-status').textContent = 'Listening…'; } catch (e) { setListening(false); }
}

/* ---------------- video stages ---------------- */
function setVideo(v, c, autoplay) {
  if (v.dataset.cid === c.id) { autoplay ? playV(v) : pauseV(v); return; }
  v.dataset.cid = c.id;
  v.poster = media(c, 'jpg');
  v.replaceChildren();
  const s1 = document.createElement('source'); s1.src = media(c, 'webm'); s1.type = 'video/webm';
  const s2 = document.createElement('source'); s2.src = media(c, 'mp4'); s2.type = 'video/mp4';
  v.append(s1, s2);
  v.load();
  if (autoplay) playV(v);
}
function playV(v) {
  v.dataset.want = '1'; v.dataset.retries = '0';
  const p = v.play();
  if (p && p.catch) p.catch((e) => {
    // Chrome blocks sound before the first tap: fall back to muted and say so
    if (e && e.name === 'NotAllowedError' && !v.muted) { v.muted = true; soundOn = false; syncSoundButtons(); v.play().catch(() => {}); }
  });
}
/* ---------------- video sound ----------------
 * The turntable videos carry each companion's spoken greeting. Autoplay is always muted (browser rule).
 * Sound turns on only after a tap; the choice is remembered on this device. */
let soundOn = false, ducked = false;
const stageVideos = () => [$('#room-video'), $('#call-video')];
function applySound() { stageVideos().forEach(v => { v.muted = !soundOn; v.volume = ducked ? 0.15 : 1; }); syncSoundButtons(); }
function duck(on) { ducked = !!on; stageVideos().forEach(v => { if (v) v.volume = ducked ? 0.15 : 1; }); }
function syncSoundButtons() {
  $$('.sound-btn').forEach(b => {
    b.setAttribute('aria-pressed', String(soundOn));
    b.querySelector('.state').textContent = soundOn ? 'on' : 'off';
    b.querySelector('.ico').textContent = soundOn ? '🔊' : '🔇';
  });
}
function setSound(on, fromButton, stage) {
  soundOn = !!on; LS.set('sound', soundOn); applySound();
  if (!fromButton) return;
  const v = stage === 'video' ? $('#call-video') : $('#room-video');
  if (soundOn) {
    // play her greeting from the start; with reduced motion it plays once and stops
    v.loop = !reduceMotion();
    try { v.currentTime = 0; } catch {}
    playV(v);
    announce(`Sound on. ${comp().name} will speak.`);
  } else announce('Sound off.');
}
function toggleSound(stage) { unlockSpeech(); setSound(!soundOn, true, stage); }
function pauseV(v) { v.dataset.want = '0'; v.pause(); }
// Chrome can pause a muted video it briefly thinks is offscreen right after a panel is shown; resume it if we still want it playing.
function keepPlaying(v) {
  v.addEventListener('ended', () => { v.dataset.want = '0'; v.loop = true; if (v.id === 'room-video') syncRoomPlay(); });
  v.addEventListener('pause', () => {
    if (v.ended) return;
    const n = +(v.dataset.retries || 0);
    if (v.dataset.want === '1' && !document.hidden && !v.closest('[role=tabpanel]').hidden && n < 3) {
      v.dataset.retries = String(n + 1);
      setTimeout(() => { if (v.dataset.want === '1') { const p = v.play(); if (p && p.catch) p.catch(() => {}); } }, 250);
    }
  });
}
function syncRoomPlay() {
  const v = $('#room-video'), b = $('#room-play');
  const playing = !v.paused;
  b.setAttribute('aria-pressed', String(playing)); b.textContent = playing ? 'Pause' : 'Play';
  b.setAttribute('aria-label', playing ? 'Pause turntable video' : 'Play turntable video');
}

/* ---------------- UI binding ---------------- */
function bind() {
  const c = comp();
  const vals = { name: c.name, title: `${c.name}, ${c.age}`, tagline: c.personality.split('.')[0] + '.', personality: c.personality, look: c.look, voiceStyle: c.voiceStyle, engine: engineLabel() };
  $$('[data-bind]').forEach(el => {
    const k = el.dataset.bind;
    if (k === 'poster') el.src = media(c, 'jpg');
    else if (k in vals) el.textContent = vals[k];
  });
  $('#chat-title').textContent = `Chat with ${c.name}, ${c.age}`;
  $('#mode-line').textContent = adultOn() ? 'mature mode on' : 'mature mode off';
  $$('#picker button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === c.id)));
  $('#room-video').setAttribute('aria-label', `${c.name} on a turntable, ${c.look}`);
  $('#call-video').setAttribute('aria-label', `${c.name}, video call`);
  const tab = activeTab();
  setVideo($('#room-video'), c, tab === 'room' && !reduceMotion());
  setVideo($('#call-video'), c, tab === 'video' && !reduceMotion());
  applySound();
  syncRoomPlay();
  $('#captions').textContent = '';
}
function buildPicker() {
  $('#picker').replaceChildren(...COMPANIONS.map((c, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button'; b.dataset.id = c.id;
    b.setAttribute('aria-pressed', 'false');
    const img = document.createElement('img'); img.src = media(c, 'jpg'); img.alt = ''; img.loading = 'lazy'; img.width = 120; img.height = 160;
    const s = document.createElement('span'); s.textContent = `${c.name}, ${c.age}`;
    b.append(img, s);
    b.addEventListener('click', () => select(i));
    li.append(b); return li;
  }));
}
async function select(i) {
  if (busy) return;
  stopSpeaking();
  current = (i + COMPANIONS.length) % COMPANIONS.length;
  LS.set('current', comp().id);
  bind();
  await loadChat();
  $('#voice-reply').textContent = '';
  announce(`Now with ${comp().name}, ${comp().age}. ${comp().personality.split('.')[0]}.`);
}

/* ---------------- tabs ---------------- */
const TABS = ['chat', 'room', 'voice', 'video', 'info'];
function activeTab() { return (TABS.find(t => $('#tab-' + t).getAttribute('aria-selected') === 'true')) || 'chat'; }
function showTab(name, focusTab) {
  TABS.forEach(t => {
    const on = t === name;
    const tb = $('#tab-' + t);
    tb.setAttribute('aria-selected', String(on)); tb.tabIndex = on ? 0 : -1;
    $('#panel-' + t).hidden = !on;
  });
  if (focusTab) $('#tab-' + name).focus();
  const rv = $('#room-video'), cv = $('#call-video');
  if (name !== 'room') pauseV(rv);
  if (name !== 'video') pauseV(cv);
  // start after the panel is laid out (Chrome may pause muted video it thinks is offscreen)
  if ((name === 'room' || name === 'video') && !reduceMotion()) setTimeout(() => playV(name === 'room' ? rv : cv), 120);
  if (name !== 'video') stopCam();
  if (rec && listening && name !== 'voice' && name !== 'video') rec.stop();
  syncRoomPlay();
  if (location.hash !== '#' + name) history_replace(name);
}
function history_replace(name) { try { window.history.replaceState(null, '', '#' + name); } catch {} }

/* ---------------- camera ---------------- */
let camStream = null;
async function toggleCam() {
  const b = $('#cam-toggle');
  if (camStream) { stopCam(); return; }
  if (!navigator.mediaDevices?.getUserMedia) { announce('Camera is not available here.'); return; }
  try {
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    const sv = $('#self-video'); sv.srcObject = camStream; sv.hidden = false; playV(sv);
    b.setAttribute('aria-pressed', 'true'); b.textContent = 'Camera on';
    announce('Your camera preview is on. It is only shown on this screen.');
  } catch (e) { announce('Camera permission was not given.'); }
}
function stopCam() {
  if (camStream) camStream.getTracks().forEach(t => t.stop());
  camStream = null;
  const sv = $('#self-video'); if (sv) { sv.srcObject = null; sv.hidden = true; }
  const b = $('#cam-toggle'); if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Camera off'; }
}

/* ---------------- settings dialog ---------------- */
let draft = Object.assign({}, settings); // unsaved per-engine model names while the dialog is open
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
  $('#ollama-url').value = settings.ollamaUrl; $('#ollama-model').value = settings[ollamaKey(settings.engine)]; $('#ollama-nothink').checked = settings.ollamaNoThink;
  $('#or-model').value = settings.orModel; $('#or-key').value = settings.orKey;
  $('#oa-url').value = settings.oaUrl; $('#oa-model').value = settings.oaModel; $('#oa-key').value = settings.oaKey;
  $('#me-name').value = profile.name; $('#me-facts').value = profile.facts.join('\n');
  $('#opt-speak').checked = settings.speak; $('#opt-speak-chat').checked = !!settings.speakChat; $('#voice-test-result').textContent = ''; $('#opt-motion').checked = reduceMotion();
  $('#fs-adult').disabled = !ageOk();
  $('#opt-adult').checked = adultOn(); $('#adult-confirm').checked = false; $('#adult-confirm-wrap').hidden = true; $('#adult-error').textContent = '';
  $('#test-result').textContent = '';
  showEngineFields();
}
function onEngineChange() {
  const sel = $('#engine'), prev = sel.dataset.prev, next = sel.value;
  if (prev === 'ollama' || prev === 'ollama_unc') draft[ollamaKey(prev)] = $('#ollama-model').value.trim() || DEFAULT_SETTINGS[ollamaKey(prev)];
  if (next === 'ollama' || next === 'ollama_unc') $('#ollama-model').value = draft[ollamaKey(next)];
  sel.dataset.prev = next;
  showEngineFields();
}
function readSettings() {
  settings.engine = ENGINES.includes($('#engine').value) ? $('#engine').value : 'offline';
  settings.ollamaUrl = $('#ollama-url').value.trim() || DEFAULT_SETTINGS.ollamaUrl;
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
  announce('Settings saved. Engine: ' + engineLabel() + '.' + modeMsg + (adultOn() && settings.engine === 'offline' ? ' The built-in offline engine stays non-explicit; pick an AI engine for mature mode.' : ''));
  return true;
}

/* ---------------- 18+ gate ---------------- */
function gate() {
  const ok = LS.get('age_ok', null);
  if (ok && ok.v === 1) return Promise.resolve();
  const g = $('#gate'); g.hidden = false;
  const others = [$('.top'), $('main'), $('.foot'), $('.skip')];
  others.forEach(el => el.setAttribute('inert', ''));
  others.forEach(el => el.setAttribute('aria-hidden', 'true'));
  setTimeout(() => $('#gate-dob').focus(), 50);
  return new Promise(res => {
    $('#gate-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#gate-error'); err.textContent = '';
      const v = $('#gate-dob').value;
      if (!v) { err.textContent = 'Please enter your date of birth.'; $('#gate-dob').focus(); return; }
      const d = new Date(v + 'T00:00:00'); const now = new Date();
      let age = now.getFullYear() - d.getFullYear();
      const m = now.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
      if (isNaN(age) || age > 120 || d > now) { err.textContent = 'Please check the date.'; $('#gate-dob').focus(); return; }
      if (age < 18) { err.textContent = 'Sorry, Factory Companions is for adults 18 and over.'; return; }
      if (!$('#gate-check').checked) { err.textContent = 'Please tick the box to confirm.'; $('#gate-check').focus(); return; }
      LS.set('age_ok', { v: 1, at: new Date().toISOString().slice(0, 10) }); // DOB itself is not stored
      g.hidden = true;
      others.forEach(el => { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); });
      $('#main').focus();
      res();
    });
  });
}

/* ---------------- PWA ---------------- */
let deferredPrompt = null;
function chosenVideoUrls() {
  const v = document.createElement('video');
  const ext = v.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4';
  return COMPANIONS.flatMap(c => [media(c, ext), media(c, 'jpg')]);
}
async function cacheVideos(manual) {
  if (!('serviceWorker' in navigator)) return;
  const reg = await navigator.serviceWorker.ready;
  const st = $('#offline-status');
  if (manual) st.textContent = 'Saving videos for offline…';
  const ch = new MessageChannel();
  ch.port1.onmessage = (e) => { if (manual || e.data.ok === false) st.textContent = e.data.ok ? 'All companions are saved for offline use.' : 'Some videos could not be saved. Try again when online.'; };
  reg.active && reg.active.postMessage({ type: 'cache-media', urls: chosenVideoUrls() }, [ch.port2]);
}
function setupPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => {
      $('#offline-status').textContent = 'Offline mode is ready.';
      navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage({ type: 'ensure-shell' });
      setTimeout(() => cacheVideos(false), 4000);
    }).catch(() => { $('#offline-status').textContent = 'Offline mode is not available in this browser.'; });
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; $('#install-btn').hidden = false; });
  $('#install-btn').addEventListener('click', async () => {
    if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#install-btn').hidden = true;
  });
  $('#cache-btn').addEventListener('click', () => cacheVideos(true));
}

/* ---------------- wire up ---------------- */
function wire() {
  // tabs with arrow keys
  TABS.forEach((t, i) => {
    const b = $('#tab-' + t);
    b.addEventListener('click', () => showTab(t));
    b.addEventListener('keydown', (e) => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % TABS.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + TABS.length) % TABS.length;
      if (e.key === 'Home') j = 0; if (e.key === 'End') j = TABS.length - 1;
      if (j != null) { e.preventDefault(); showTab(TABS[j], true); }
    });
  });
  $$('[data-act=prev]').forEach(b => b.addEventListener('click', () => select(current - 1)));
  $$('[data-act=next]').forEach(b => b.addEventListener('click', () => select(current + 1)));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => {
    showTab(b.dataset.goto);
    const target = b.dataset.anchor ? $('#' + b.dataset.anchor) : $('#panel-' + b.dataset.goto + ' h2');
    if (target) { target.setAttribute('tabindex', '-1'); target.focus(); target.scrollIntoView({ block: 'start' }); }
    else if (b.dataset.goto === 'chat') $('#chat-input').focus();
  }));
  // chat
  $('#chat-form').addEventListener('submit', (e) => {
    e.preventDefault(); const i = $('#chat-input'); const t = i.value; i.value = ''; send(t, 'chat'); i.focus();
  });
  $('#chat-input').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#chat-form').requestSubmit(); } });
  $('#chat-clear').addEventListener('click', async () => {
    if (!confirm(`Clear your chat with ${comp().name}? This cannot be undone.`)) return;
    history = []; await DB.set(comp().id, history); renderLog(); announce('Chat cleared.');
  });
  // room
  $('#room-play').addEventListener('click', () => { const v = $('#room-video'); v.paused ? playV(v) : pauseV(v); });
  keepPlaying($('#room-video')); keepPlaying($('#call-video'));
  ['play', 'pause'].forEach(ev => $('#room-video').addEventListener(ev, syncRoomPlay));
  const stage = $('#room-stage'); let sx = null;
  stage.addEventListener('pointerdown', e => { sx = e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) select(current + (dx < 0 ? 1 : -1)); });
  document.addEventListener('keydown', e => {
    if (activeTab() !== 'room' || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName) || document.activeElement?.getAttribute('role') === 'tab') return;
    if (e.key === 'ArrowRight') select(current + 1); if (e.key === 'ArrowLeft') select(current - 1);
  });
  // voice + call
  $('#voice-talk').addEventListener('click', () => startTalk('voice'));
  $('#call-talk').addEventListener('click', () => startTalk('call'));
  $('#voice-repeat').addEventListener('click', () => { unlockSpeech(); const t = $('#voice-reply').textContent; if (t) speak(t); else announce('No reply yet.'); });
  $('#voice-stop').addEventListener('click', () => { stopSpeaking(); announce('Stopped.'); });
  $('#cam-toggle').addEventListener('click', toggleCam);
  $('#call-form').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#call-input'); const t = i.value; i.value = ''; send(t, 'call'); });
  const sup = [];
  if (!SR) sup.push('Speech recognition is not supported in this browser; type in Chat instead.');
  if (!('speechSynthesis' in window)) sup.push('Reading aloud is not supported in this browser.');
  $('#voice-support').textContent = sup.join(' ') || 'Tap Talk, speak, and the reply is read aloud. TalkBack users: you may want to pause TalkBack speech while talking.';
  if (TTS) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch {} }
  // first tap anywhere: unlock speech for Android, and bring back video sound if it was left on
  const firstGesture = (e) => {
    document.removeEventListener('pointerdown', firstGesture, true); document.removeEventListener('keydown', firstGesture, true); document.removeEventListener('click', firstGesture, true);
    unlockSpeech();
    if (LS.get('sound', false) && !soundOn && !(e.target && e.target.closest && e.target.closest('.sound-btn'))) setSound(true, false);
  };
  ['pointerdown', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, firstGesture, true));
  $$('.sound-btn').forEach(b => b.addEventListener('click', () => toggleSound(b.dataset.stage)));
  $('#voice-test').addEventListener('click', async () => {
    const out = $('#voice-test-result');
    unlockSpeech();
    if (!TTS) { out.textContent = 'Reading aloud is not available in this browser.'; return; }
    out.textContent = 'Speaking a test line…';
    const ok = await speak(`Hi, I'm ${comp().name}. This is how I sound when I read replies aloud.`);
    out.textContent = ok ? 'Voice test finished. If you heard nothing, check your media volume and Text-to-speech settings.' : 'The voice test did not play. Check your media volume and the Text-to-speech engine in phone settings.';
  });
  // settings
  const dlg = $('#settings');
  $('#settings-btn').addEventListener('click', () => { fillSettings(); dlg.showModal(); });
  $('#settings-close').addEventListener('click', () => { dlg.close(); $('#settings-btn').focus(); });
  $('#settings-save').addEventListener('click', () => { if (saveSettings()) { dlg.close(); $('#settings-btn').focus(); } });
  $('#engine').addEventListener('change', onEngineChange);
  $('#opt-adult').addEventListener('change', () => {
    const need = $('#opt-adult').checked && !settings.adult;
    $('#adult-confirm-wrap').hidden = !need; $('#adult-confirm').checked = false; $('#adult-error').textContent = '';
  });
  $('#test-engine').addEventListener('click', async () => {
    const out = $('#test-result'); const prev = Object.assign({}, settings), prevProfile = JSON.parse(JSON.stringify(profile));
    readSettings();
    if (settings.engine === 'offline') { out.textContent = 'Built-in engine works offline. Nothing to test.'; Object.assign(settings, prev); return; }
    out.textContent = 'Testing…';
    try { const r = await chatCompletion(comp(), [{ role: 'user', text: 'Say hello in five words.' }]); out.textContent = 'It works. Reply: ' + r; }
    catch (e) { out.textContent = 'No answer. ' + (e.friendly || 'Check the address, model and key') + '.'; }
    Object.assign(settings, prev); profile = prevProfile;
  });
  $('#wipe').addEventListener('click', async () => {
    if (!confirm('Delete all chats, your name, facts, settings and the age confirmation from this device?')) return;
    await DB.clearAll(); Object.keys(localStorage).filter(k => k.startsWith('fc_')).forEach(k => localStorage.removeItem(k));
    if ('caches' in window) { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('fcv2-')).map(k => caches.delete(k))); }
    location.reload();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopCam(); $('#room-video').pause(); $('#call-video').pause(); } else { ['#room-video', '#call-video'].forEach(id => { const v = $(id); if (v.dataset.want === '1' && !v.closest('[role=tabpanel]').hidden) playV(v); }); } });
}

// With very large text the header can fill the screen; then let it scroll away instead of staying pinned.
function fitHeader() { const t = $('.top'); if (!t) return; t.classList.remove('static'); if (t.offsetHeight > window.innerHeight * 0.28) t.classList.add('static'); }
async function init() {
  $('#ver').textContent = VERSION;
  fitHeader(); window.addEventListener('resize', fitHeader);
  if ('ResizeObserver' in window) new ResizeObserver(() => fitHeader()).observe(document.documentElement);
  buildPicker(); wire();
  const start = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'chat';
  showTab(start);
  bind();
  await loadChat();
  setupPWA();
  await gate();
  if (!reduceMotion()) { if (activeTab() === 'room') playV($('#room-video')); }
}
init();
