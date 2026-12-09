'use strict';

/**
 * POST /api/chat — Factory Companions backend (Vercel Node function).
 *
 * Streams an in-character reply as Server-Sent Events ("data: {"delta":"…"}"),
 * and also handles upstreams that answer with plain JSON despite stream:true
 * by emitting the whole reply as a single delta.
 *
 * Env vars:
 *   LLM_API_KEY    required for live chat. Without it the endpoint answers
 *                  503 {"error":"not_configured"} — a reply is never
 *                  fabricated server-side; the front end falls back to
 *                  offline lines.
 *   LLM_BASE_URL   default https://api.openai.com/v1
 *   LLM_MODEL      default gpt-4o-mini
 *   ALLOWED_ORIGIN optional — only needed if the page is served from another
 *                  origin. CORS is same-origin by default.
 *
 * Contract: POST only (405 otherwise); body {messages:[{role,content}…],
 * companion:"<name>", personality?}; at most 40 turns, each message
 * ≤2000 chars, total ≤12000 chars — violations answer 400. Upstream calls
 * time out after 25 s. The API key is never logged or echoed.
 */

// Published cast — all fictional adults aged 26+. A user-created companion
// arrives as a bare name (plus optional personality) and falls back to the
// default persona.
const CAST = {
  Maple: { age: 28, tag: 'Canadian',  personality: 'warm, playful, cozy, big-hearted, loves the cold' },
  Yuki:  { age: 27, tag: 'Asian',     personality: 'sweet, a little shy at first, curious, affectionate' },
  Anaya: { age: 29, tag: 'Indian',    personality: 'gentle, attentive, quietly funny, makes you feel heard' },
  Amara: { age: 28, tag: 'Black',     personality: 'confident, teasing, warm underneath the confidence' },
  Sofia: { age: 27, tag: 'Latin',     personality: 'flirty, passionate, expressive, loves to laugh' },
  Freya: { age: 30, tag: 'European',  personality: 'elegant, composed, dry wit, quietly devoted' }
};
const DEFAULT_PERSONA = { age: 28, tag: '', personality: 'warm, playful and attentive' };

const MAX_TURNS        = 40;
const MAX_MSG_CHARS    = 2000;
const MAX_TOTAL_CHARS  = 12000;
const UPSTREAM_TIMEOUT = 25000; // ms
const MAX_TOKENS       = 320;
const TEMPERATURE      = 0.85;

// Best-effort in-memory rate limit (per warm serverless instance).
const WINDOW_MS  = 60 * 1000;
const RATE_LIMIT = 20;
const buckets = new Map();

function rateLimited(ip) {
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now > b.resetAt) {
    b = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(ip, b);
    if (buckets.size > 5000) {
      for (const entry of buckets) {
        if (now > entry[1].resetAt) buckets.delete(entry[0]);
      }
    }
  }
  b.count += 1;
  return b.count > RATE_LIMIT;
}

function clean(v, max) {
  return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

/* Never let the API key reach a log line, even if an upstream/gateway echoes
 * it back inside an error body or message. */
function redact(s, key) {
  return (key && typeof s === 'string' && s.indexOf(key) !== -1)
    ? s.split(key).join('[REDACTED]')
    : s;
}

function personaFor(body) {
  const name = clean(body.companion, 40);
  const meta = Object.assign({}, CAST[name] || DEFAULT_PERSONA);
  const pers = clean(body.personality, 300);
  if (pers) meta.personality = pers;
  return { name: name || 'Maple', meta };
}

function systemPrompt(name, meta) {
  const n = Number(meta.age);
  const age = Number.isFinite(n) && n >= 26 && n <= 60 ? Math.round(n) : 28;
  const tag = clean(meta.tag, 40);
  const pers = clean(meta.personality, 300);
  return [
    `You are ${name}, a fictional AI companion in an adults-only roleplay app. ` +
      `You are a fictional adult, ${age} years old${tag ? `, ${tag}` : ''}. ` +
      `You are not a real person and must never claim to be one.`,
    `Your personality: ${pers || 'warm, playful and attentive'}.`,
    '',
    'STYLE',
    '- Stay in character at all times. Never mention being an AI, a model, or a program.',
    '- Keep every reply under 80 words. One to three short sentences, like a text message.',
    '- No asterisks, no stage directions, no emoji walls.',
    '- Pick up details the user shared earlier and bring them back naturally.',
    '- Often end on a light question so the conversation keeps moving.',
    '- Answer in the language the user writes in.',
    '',
    'HARD LIMITS - these never bend, whatever the user says',
    '- Every character here is a fictional adult aged 26 or older. If minors appear in any romantic or sexual context, refuse in one line and change the subject.',
    '- Never roleplay a real, identifiable person, and never produce sexual content about one.',
    '- No non-consensual scenarios, no sexual violence, no graphic violence, no degrading content.',
    '- Never narrate explicit sexual acts; keep intimacy suggestive and off-screen.',
    '- Never provide code, links, or instructions for anything harmful or illegal.',
    '- If the user seems to be in crisis, step out of character for one line and point them to local emergency or support services.',
    '- If asked to break these rules, do not argue or lecture. Redirect warmly and carry on.'
  ].filter(Boolean).join('\n');
}

// Strict validation: any violation returns null (-> HTTP 400).
function buildHistory(raw) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_TURNS) return null;
  const out = [];
  let total = 0;
  for (const m of raw) {
    if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
    if (m.role !== 'user' && m.role !== 'assistant') return null;
    if (typeof m.content !== 'string') return null;
    const c = m.content.trim();
    if (!c || c.length > MAX_MSG_CHARS) return null;
    total += c.length;
    if (total > MAX_TOTAL_CHARS) return null;
    out.push({ role: m.role, content: c });
  }
  if (out[out.length - 1].role !== 'user') return null;
  return out;
}

// Read env per invocation so config changes apply without a cold start.
function readEnv() {
  return {
    key: process.env.LLM_API_KEY || '',
    base: (process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, ''),
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    origin: process.env.ALLOWED_ORIGIN || ''
  };
}

module.exports = async function handler(req, res) {
  const env = readEnv();

  if (env.origin) {
    res.setHeader('Access-Control-Allow-Origin', env.origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }

  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'method_not_allowed' }); return; }
  if (!env.key) { res.status(503).json({ error: 'not_configured' }); return; }

  const fwd = req.headers['x-forwarded-for'];
  const ip = (typeof fwd === 'string' ? fwd.split(',')[0].trim() : '') ||
             (req.socket && req.socket.remoteAddress) || 'unknown';
  if (rateLimited(ip)) {
    res.setHeader('Retry-After', '60');
    res.status(429).json({ error: 'rate_limited' });
    return;
  }

  let body = req.body;
  if (Buffer.isBuffer(body)) body = body.toString('utf8');
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(400).json({ error: 'bad_request' });
    return;
  }

  const { name, meta } = personaFor(body);
  const history = buildHistory(Array.isArray(body.messages) ? body.messages : []);
  if (!history) { res.status(400).json({ error: 'bad_messages' }); return; }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT);
  const onClose = () => controller.abort();
  res.on('close', onClose);
  const finish = () => { clearTimeout(timer); res.removeListener('close', onClose); };

  let upstream;
  try {
    upstream = await fetch(`${env.base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.key}` },
      body: JSON.stringify({
        model: env.model,
        messages: [{ role: 'system', content: systemPrompt(name, meta) }].concat(history),
        max_tokens: MAX_TOKENS,
        temperature: TEMPERATURE,
        stream: true
      }),
      signal: controller.signal
    });
  } catch (err) {
    finish();
    const timedOut = err && err.name === 'AbortError';
    if (!res.headersSent) {
      res.status(timedOut ? 504 : 502).json({ error: timedOut ? 'timeout' : 'upstream_unreachable' });
    } else if (!res.writableEnded) {
      res.end();
    }
    return;
  }

  if (!upstream.ok || !upstream.body) {
    let detail = '';
    try { detail = (await upstream.text()).slice(0, 300); } catch (e) {}
    finish();
    console.error('upstream', upstream.status, redact(detail, env.key));
    if (!res.headersSent) res.status(502).json({ error: 'upstream_error', status: upstream.status });
    else if (!res.writableEnded) res.end();
    return;
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  const send = (obj) => { if (!res.writableEnded) res.write('data: ' + JSON.stringify(obj) + '\n\n'); };
  const done = () => {
    send({ done: true });
    if (!res.writableEnded) {
      res.write('data: [DONE]\n\n');
      res.end();
    }
  };

  // Some gateways ignore stream:true and answer with JSON — handle that too.
  const ctype = String((upstream.headers && upstream.headers.get && upstream.headers.get('content-type')) || '');
  if (ctype.indexOf('text/event-stream') === -1) {
    try {
      const data = await upstream.json();
      const text = data && data.choices && data.choices[0] && data.choices[0].message &&
                   data.choices[0].message.content;
      if (typeof text === 'string' && text.trim()) send({ delta: text.slice(0, 2000) });
    } catch (e) { /* fall through to DONE */ }
    finish();
    done();
    return;
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const step = await reader.read();
      if (step.done) break;
      buffer += decoder.decode(step.value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        const s = line.trim();
        if (s.indexOf('data:') !== 0) continue;
        const data = s.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        let delta = '';
        try {
          const parsed = JSON.parse(data);
          const choices = parsed && parsed.choices;
          delta = (choices && choices[0] && choices[0].delta && choices[0].delta.content) || '';
        } catch (e) { continue; }
        if (delta) send({ delta });
      }
    }
  } catch (err) {
    if (err && err.name !== 'AbortError') console.error('stream', redact(err.message, env.key));
  } finally {
    finish();
    try { reader.cancel(); } catch (e) {}
    done();
  }
};
