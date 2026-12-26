# Factory Companions

**LIVE (front end): https://creativefactoryops-yules.github.io/factory-companions/**

18+ PWA: six fictional AI companions (Maple, Yuki, Anaya, Amara, Sofia, Freya — all fictional
adults aged 26+, no real persons). The app is the **v2 build (2.3.6)** — dark, one-screen, four tabs
(Chat · Room · Call · Info), an installable offline PWA. Zero runtime dependencies: static front end
+ one Vercel-ready serverless function (`api/chat.js`, unused by the v2 app, which talks to the
device's own Ollama or a key the user enters). The old `/v2/` folder is now a redirect to the root.

**2.3.6:** fresh installs start on the uncensored **Moe 1.5b** engine (Ollama at `http://localhost:11434`;
dolphin-phi, wizard-vicuna, qwen3-abliterated, hermes3 and companion stay in the "Pick her brain" list).
On every open the app checks for Ollama by itself; the line under the top bar shows
`Moe connected` or `Ollama not running — tap Copy…` or `Local network blocked by Chrome — tap to allow…`.
Until Ollama answers, replies come from the built-in offline engine, so the chat never breaks.
**Mature mode is on by default** once the 18+ gate is passed (turn it off in Settings). The 18+ gate and
the always-on hard lines are unchanged.

**Phone Ollama on Android Chrome (2.3.6):** the page is HTTPS (github.io) and Ollama is
`http://localhost:11434`. Chrome 142+ treats that as a *Local Network Access* request (permission prompt
on a user tap; blocked outright without one) and Ollama separately needs `OLLAMA_ORIGINS='*'` for the
cross-origin call. The app now annotates its Ollama `fetch()` calls with
`targetAddressSpace: 'loopback' | 'local'`, reports a blocked permission as its own status
(`Local network blocked by Chrome — tap to allow (site controls → Local network access → Allow)` — tap
the status line to trigger the prompt), and offers **Local mode** when the direct path stays blocked:

```sh
curl -fsSL https://raw.githubusercontent.com/creativefactoryops-yules/factory-companions/main/tools/local_bridge.py | python3 -
```

Run it in Termux (or the proot distro where Ollama runs; needs `python3`). It serves the app at
`http://localhost:8787/` and proxies `/ollama/*` to `127.0.0.1:11434` — one loopback origin, so there is
no mixed content, no Local Network Access prompt and no `OLLAMA_ORIGINS` needed. Open
`http://localhost:8787/` in Chrome and keep the bridge running while you chat; the status line then
reads `Moe connected via local bridge`. The HTTPS page keeps working as before (offline engine) if the
bridge is not running. The status line's **Local mode** button copies that one-liner.

**Hosting today:** GitHub Pages from this exact repo (`creativefactoryops-yules/factory-companions`,
branch `main`, `.nojekyll`) — `git push` to `main` IS the deploy. The chat endpoint is not wired
on a static host, so chat runs in offline mode with the visible banner and canned lines, exactly
as designed. **To light up live AI chat**, deploy `api/chat.js` on Vercel (see below) — the front
end already calls `api/chat` and switches over automatically.

## Layout

| File | What it is |
| --- | --- |
| `index.html`, `app.js`, `styles.css` | The v2 app (one screen, Chat / Room / Call / Info tabs, 18+ gate, settings) |
| `manifest.webmanifest`, `icons/` | PWA install (standalone, maskable icons) |
| `media/` | Companion videos and face images (`?v=<MEDIA_REV>` in app.js busts the cache) |
| `sw.js` | Service worker, cache `fcv2-2.3.6-shell`: pages network-first (3 s), app files versioned, videos cached lazily; deletes old `fcv2-*` and `factory-v*` caches on activate |
| `tools/local_bridge.py` | Local mode: stdlib-only reverse proxy (`http://localhost:8787/`) that serves the app and proxies `/ollama/*` to `127.0.0.1:11434` |
| `v2/index.html` | Redirect to the app root; unregisters the old `/v2/` service worker |
| `icon-192.png`, `icon-512.png` | Legacy root icons, kept for `404.html` |
| `api/chat.js` | `POST /api/chat` — Vercel Node function, streams SSE deltas from the LLM |
| `icon-192.png`, `icon-512.png` | Brand icons (regenerate deterministically: `python3 tools/gen-icons.py`) |
| `tools/selftest.js` | Local behaviour test for the API function: `node tools/selftest.js` |
| `tools/gen-icons.py` | stdlib-only PNG generator for the two icons |

## Environment (set on Vercel for live chat)

- `LLM_API_KEY` — **required** for real replies. Without it `/api/chat` answers
  `503 {"error":"not_configured"}` and the front end shows the offline banner with canned lines.
- `LLM_BASE_URL` — default `https://api.openai.com/v1`
- `LLM_MODEL` — default `gpt-4o-mini`
- `ALLOWED_ORIGIN` — only if the page is served from a different origin (CORS is same-origin by default)

```sh
# wire env + apply (Vercel)
npx vercel env add LLM_API_KEY production
npx vercel --prod
```

## Deploy

```sh
cd factory-companions
npx vercel --prod --yes --token "$DEPLOY_API_TOKEN"
```

## Verify (run against the production URL)

```sh
curl -s -o /dev/null -w 'home:%{http_code}\n'      <URL>/
curl -s -o /dev/null -w 'manifest:%{http_code}\n'  <URL>/manifest.webmanifest
curl -s -o /dev/null -w 'sw:%{http_code}\n'        <URL>/sw.js
curl -s -o /dev/null -w 'icon192:%{http_code}\n'   <URL>/icon-192.png
curl -s -X POST <URL>/api/chat -H 'content-type: application/json' \
  -d '{"messages":[{"role":"user","content":"hi"}],"companion":"Maple"}' -w '\nstatus:%{http_code}\n'
curl -s -o /dev/null -w '404route:%{http_code}\n'    <URL>/nope
```

`/api/chat` must be `200` (SSE stream) or `503 not_configured` (no key yet) — never a 500.

## Adding the companion clips later

Drop the `.mp4` files next to `index.html` and make sure each doll's `video` field in the
`DOLLS` array in `index.html` points at the right file. With no clip the app shows the designed
stage placeholder, the live badge stays hidden, Play/Sound go inert and the switcher shows an
"Awaiting clip" chip — everything keeps working.
