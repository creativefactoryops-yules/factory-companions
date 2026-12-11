# FACTORY COMPANIONS v2

An installable, offline-first PWA with six fictional adult AI companion characters (all 25+). By **buildyou** — you build you.
Lives in the `v2/` folder; all paths are relative, so it works in any subfolder.

- Free, local, private. No accounts, no tracking. Chats, settings and keys live in IndexedDB/localStorage on your device.
- 18+ gate on first visit. **Mature mode** is off by default; turn it on in Settings with an extra confirmation.
- Hard lines are always on (system prompt + on-device input filter): adults only, nothing youthful, no non-consent, no incest, no animals, no real or famous people, nothing illegal.
- The built-in offline engine is canned text and always non-explicit.
- Edit names, ages, personalities and voices in the `COMPANIONS` config at the top of `app.js`. Keep every age 25 or older.

## AI engines (Settings → AI engine)

- Built-in offline
- Phone (Ollama) – qwen3:1.7b
- Phone (Ollama) – uncensored: `dolphin-phi` (2.7B, ~1.6 GB free space needed)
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
