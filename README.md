# Factory Companions

**LIVE (front end): https://creativefactoryops-yules.github.io/factory-companions/**

18+ PWA: six fictional AI companions (Maple, Yuki, Anaya, Amara, Sofia, Freya — all fictional
adults aged 26+, no real persons) in a dark, scarlet-accented, mobile-first UI. Zero runtime
dependencies: static front end + one Vercel-ready serverless function (`api/chat.js`).

**Hosting today:** GitHub Pages from this exact repo (`creativefactoryops-yules/factory-companions`,
branch `main`, `.nojekyll`) — `git push` to `main` IS the deploy. The chat endpoint is not wired
on a static host, so chat runs in offline mode with the visible banner and canned lines, exactly
as designed. **To light up live AI chat**, deploy `api/chat.js` on Vercel (see below) — the front
end already calls `api/chat` and switches over automatically.

## Layout

| File | What it is |
| --- | --- |
| `index.html` | The whole app (single page, 6 sections, bottom nav) |
| `manifest.json` | PWA install (standalone, `#0a0a0a`, maskable icons) |
| `sw.js` | Service worker, cache `factory-v3`: shell cache-first, everything else network-first, `/api/*` never cached |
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
curl -s -o /dev/null -w 'manifest:%{http_code}\n'  <URL>/manifest.json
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
