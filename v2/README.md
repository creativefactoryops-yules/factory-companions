# /v2/ — moved to the app root

Since build **2.2.0** (2026-12-16) the Factory Companions app lives at the repo root and is served at
<https://creativefactoryops-yules.github.io/factory-companions/>. This folder only keeps a redirect
page so links to `/v2/` keep working; it also unregisters the old `/v2/` service worker.

Source: `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `icons/`, `media/` at the repo root.
The notes below describe the app and still apply.

Lives at the repo root; all paths are relative, so it also works in any subfolder.

- Free, local, private. No accounts, no tracking. Chats, settings and keys live in IndexedDB/localStorage on your device.
- 18+ gate on first visit. **Mature mode** is on by default once the gate is passed (since 2.2.0); turn it off in Settings. Turning it back on asks for an extra confirmation.
- Hard lines are always on (system prompt + on-device input filter): adults only, nothing youthful, no non-consent, no incest, no animals, no real or famous people, nothing illegal.
- The built-in offline engine is canned text and always non-explicit.
- Edit names, ages, personalities and voices in the `COMPANIONS` config at the top of `app.js`. Keep every age 25 or older.

## AI engines (Settings → AI engine)

- Built-in offline (also used automatically while Ollama is unreachable)
- Phone (Ollama) – qwen3:1.7b
- Phone (Ollama) – uncensored: `dolphin-phi` (2.7B, ~1.6 GB free space needed) — **the default since 2.2.0, auto-detected on open**
- OpenRouter – uncensored (your key): default `cognitivecomputations/dolphin-mistral-24b-venice-edition`, alternates `thedrummer/cydonia-24b-v4.1`, `gryphe/mythomax-l2-13b`. The key is stored only on the device and sent only to openrouter.ai.
- Any OpenAI-compatible `/v1/chat/completions` endpoint

Replies stream in (server-sent events) when the engine supports it.

## Ollama on Android (Termux)

    pkg install ollama
    ollama pull dolphin-phi
    OLLAMA_ORIGINS='*' ollama serve

Never commit API keys. Characters are fictional. 18+.

## Sound and read-aloud (2.0.1)

- Each turntable video carries the companion's spoken greeting (AAC in mp4, Opus in webm). Videos start muted (browser rule); the big **Sound** button on the Doll Room and Video call turns sound on after a tap. The choice is remembered on this device.
- Read-aloud uses the phone's text-to-speech. Settings → Comfort has "Read replies aloud in Voice and Video" (on by default), "Also read replies aloud in Chat" (off by default) and **Test voice**. While a companion speaks, video sound is turned down.

## 2.1.0 redesign

- One screen per tab, no page scroll: slim top bar (her face and name to switch companion, settings), bottom tabs Chat · Room · Call · Info. Sized with 100dvh, safe-area insets and visualViewport, so the message box rides above the keyboard.
- Chat: one scroll area, her greeting first, input pinned at the bottom, smart autoscroll with a "New message" pill. Clear chat is in the ⋮ menu.
- Room: edge-to-edge video, floating Sound and ◀ ▶, a strip of faces to switch, pause as a small icon.
- Call (Voice and Video merged): video or voice-only, captions over the video, Talk / Mute / Hang up, optional camera preview.
- Her spoken greeting plays once per companion per visit, then the video loops silently. Videos pause while you talk or she reads aloud.
- Content filter: ages count only when clearly an age and in a sexual or romantic context (or a person's age in mature mode); family, pets, work and school talk is never stopped; neutral refusals; hard lines unchanged.
- Videos load only when watched (plus the next one on Wi-Fi); media URLs carry ?v=<rev> (MEDIA_REV in app.js and MEDIA in sw.js must match). New versions show a "New version ready, tap to refresh" toast.
