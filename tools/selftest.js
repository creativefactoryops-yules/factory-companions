'use strict';

/**
 * tools/selftest.js — local behaviour test for api/chat.js (Vercel function).
 * No external network: a fake OpenAI-style SSE upstream runs on 127.0.0.1.
 *
 *   node tools/selftest.js
 *
 * Covers: 405/OPTIONS, 503 not_configured without a key, 400 on bad bodies,
 * strict message validation, SSE relay through a mock upstream, and 502 when
 * the upstream is unreachable.
 */
const http = require('http');
const assert = require('assert');

let UPSTREAM_PORT = 0;

// --- fake LLM upstream ----------------------------------------------------
const upstreamSrv = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    if (req.headers.authorization !== 'Bearer test-key') {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end('{}');
      return;
    }
    const parsed = JSON.parse(body);
    assert.strictEqual(parsed.stream, true, 'upstream request must ask for streaming');
    assert.strictEqual(parsed.messages[0].role, 'system', 'first upstream message must be the system prompt');
    assert.ok(parsed.messages[0].content.length > 100, 'system prompt looks empty');
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.write('data: ' + JSON.stringify({ choices: [{ delta: { content: 'Hello ' } }] }) + '\n\n');
    setTimeout(() => {
      res.write('data: ' + JSON.stringify({ choices: [{ delta: { content: 'there.' } }] }) + '\n\n');
      res.write('data: [DONE]\n\n');
      res.end();
    }, 30);
  });
});

// --- mock Vercel req/res --------------------------------------------------
function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    chunks: [],
    headersSent: false,
    writableEnded: false,
    listeners: {},
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    status(code) { this.statusCode = code; return this; },
    json(obj) {
      this.setHeader('content-type', 'application/json');
      this.end(JSON.stringify(obj));
    },
    writeHead(code, hdrs) {
      this.statusCode = code;
      if (hdrs) Object.keys(hdrs).forEach((k) => this.setHeader(k, hdrs[k]));
      this.headersSent = true;
    },
    write(chunk) { this.chunks.push(String(chunk)); },
    end(chunk) {
      if (chunk != null) this.chunks.push(String(chunk));
      this.headersSent = true;
      this.writableEnded = true;
    },
    flushHeaders() { this.headersSent = true; },
    on(evt, fn) { (this.listeners[evt] = this.listeners[evt] || []).push(fn); },
    removeListener(evt, fn) {
      const l = this.listeners[evt] || [];
      const i = l.indexOf(fn);
      if (i !== -1) l.splice(i, 1);
    },
    body() { return this.chunks.join(''); }
  };
}

function call(handler, method, bodyObj) {
  return new Promise((resolve) => {
    const res = mockRes();
    const body = bodyObj === undefined ? undefined : JSON.stringify(bodyObj);
    const req = {
      method,
      headers: { 'x-forwarded-for': '127.0.0.1' },
      body,
      socket: { remoteAddress: '127.0.0.1' },
      on() {},
      removeListener() {}
    };
    Promise.resolve(handler(req, res)).then(() => {
      // give any trailing async work a tick to land
      setTimeout(() => resolve(res), 60);
    });
  });
}

async function main() {
  await new Promise((r) => { upstreamSrv.listen(0, '127.0.0.1', r); });
  UPSTREAM_PORT = upstreamSrv.address().port;

  const handler = require('../api/chat.js');
  const base = `http://127.0.0.1:${UPSTREAM_PORT}/v1`;

  // 1. GET -> 405
  let r = await call(handler, 'GET');
  assert.strictEqual(r.statusCode, 405, 'GET must be 405, got ' + r.statusCode);
  assert.ok(/method_not_allowed/.test(r.body()), '405 body: ' + r.body());

  // 2. OPTIONS -> 204
  r = await call(handler, 'OPTIONS');
  assert.strictEqual(r.statusCode, 204, 'OPTIONS must be 204, got ' + r.statusCode);

  // 3. no key -> 503 not_configured
  delete process.env.LLM_API_KEY;
  process.env.LLM_BASE_URL = base;
  r = await call(handler, 'POST', { messages: [{ role: 'user', content: 'hi' }], companion: 'Maple' });
  assert.strictEqual(r.statusCode, 503, 'no key must be 503, got ' + r.statusCode);
  assert.ok(/not_configured/.test(r.body()), '503 body: ' + r.body());

  // 4. invalid JSON body -> 400
  process.env.LLM_API_KEY = 'test-key';
  const res = mockRes();
  await handler({ method: 'POST', headers: {}, body: '{oops', socket: { remoteAddress: '127.0.0.1' }, on() {}, removeListener() {} }, res);
  await new Promise((t) => setTimeout(t, 20));
  assert.strictEqual(res.statusCode, 400, 'bad JSON must be 400, got ' + res.statusCode);

  // 5. non-array messages -> 400
  r = await call(handler, 'POST', { messages: 'nope', companion: 'Maple' });
  assert.strictEqual(r.statusCode, 400, 'messages must be an array: ' + r.statusCode);

  // 6. more than 40 turns -> 400
  const tooMany = [];
  for (let i = 0; i < 41; i++) tooMany.push({ role: i % 2 ? 'assistant' : 'user', content: 'x' });
  r = await call(handler, 'POST', { messages: tooMany, companion: 'Maple' });
  assert.strictEqual(r.statusCode, 400, '>40 turns must be 400, got ' + r.statusCode);

  // 7. last message not from user -> 400
  r = await call(handler, 'POST', { messages: [{ role: 'assistant', content: 'hi' }], companion: 'Maple' });
  assert.strictEqual(r.statusCode, 400, 'last turn must be user: ' + r.statusCode);

  // 8. message over 2000 chars -> 400
  r = await call(handler, 'POST', { messages: [{ role: 'user', content: 'x'.repeat(2001) }], companion: 'Maple' });
  assert.strictEqual(r.statusCode, 400, '>2000 chars must be 400, got ' + r.statusCode);

  // 9. valid request -> 200 SSE relay with both deltas
  r = await call(handler, 'POST', {
    messages: [{ role: 'user', content: 'hello' }],
    companion: 'Yuki',
    personality: 'sweet and shy'
  });
  assert.strictEqual(r.statusCode, 200, 'valid POST must be 200, got ' + r.statusCode);
  assert.ok(/text\/event-stream/.test(String(r.headers['content-type'])), 'SSE content-type');
  const body = r.body();
  assert.ok(body.indexOf('Hello ') !== -1, 'delta 1 missing: ' + body);
  assert.ok(body.indexOf('there.') !== -1, 'delta 2 missing: ' + body);
  assert.ok(body.indexOf('[DONE]') !== -1, 'DONE missing: ' + body);

  // 10. unreachable upstream -> 502
  process.env.LLM_BASE_URL = 'http://127.0.0.1:1/v1';
  r = await call(handler, 'POST', { messages: [{ role: 'user', content: 'hi' }], companion: 'Maple' });
  assert.strictEqual(r.statusCode, 502, 'dead upstream must be 502, got ' + r.statusCode);
  assert.ok(/upstream_unreachable/.test(r.body()), '502 body: ' + r.body());

  // 11. the API key never appears in any response
  process.env.LLM_BASE_URL = base;
  r = await call(handler, 'POST', { messages: [{ role: 'user', content: 'hi' }], companion: 'Maple' });
  assert.ok(r.body().indexOf('test-key') === -1, 'key leaked into the response');

  upstreamSrv.close();
  console.log('SELFTEST PASS — 11 checks (405, 204, 503, 400 x5, 200 SSE, 502, no key leak)');
  process.exit(0);
}

main().catch((err) => {
  console.error('SELFTEST FAIL:', err && err.stack || err);
  process.exit(1);
});
