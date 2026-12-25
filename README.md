<p align="center"><img src="assets/logo.svg" alt="AI Device Control" width="900"></p>

# AI Device Control — Sana, Free AI Agent

A **free AI agent** that controls your devices by voice and text. Say
*"Open WhatsApp"*, *"Play a song on YouTube"* or *"Call Mom"*, and it
happens instantly. Commands are understood in professional English, as
well as common Hindi and Hinglish phrases.

**100% free:** no paid API, no API key and no subscription. The agent
engine is a fast rule-based system, so replies are instant and cost
nothing. Anyone can use it free of charge.

Built by **SUHEL ANSARI**.

## Features

- 🎙️ **Voice commands** — microphone button, live transcript,
  continuous-listening mode, and a keyboard-microphone fallback for
  in-app browsers
- ⚡ **Instant app opening** — WhatsApp, YouTube, Instagram, Gmail,
  Maps, Spotify, Telegram, Amazon, Flipkart, Netflix, ChatGPT and
  25+ more. If the phone blocks automatic opening, a large one-tap
  button appears
- 📞 **Call, WhatsApp or message by name** — save contacts in Memory,
  then say *"Call Mom"*
- 🧠 **Agent planner** — *"Create a plan for a Goa trip"* turns a goal
  into a step-by-step checklist with progress tracking
- ⏰ **Reminders and timer** — *"Remind me to drink water in
  5 minutes"*, announced aloud when due
- 📝 **Notes** — *"Note that I need to go to the market tomorrow"*
- 💾 **Memory** — contacts, preferences and facts: *"Remember that…"*
- 🔁 **Routines and automations** — one name runs several commands,
  with an optional daily trigger time
- 📱 **Device dashboard** — iPhone, Android, Mac and Windows devices,
  each shown with its platform logo drawn in code (Apple, Windows and
  Android marks rendered as inline SVG; no trademark image files are
  hotlinked)
- 🔍 **Search hub and dialler** — Google, YouTube, Maps and Amazon
  search, plus a number pad for calls, WhatsApp and SMS
- 🧮 Calculator, time and date, jokes, directions and song search —
  all by voice
- 🛠️ **Setup guide** — how to enable full voice control on iPhone
  (Voice Control and Siri), Android (Voice Access and Google
  Assistant), Mac and Windows

## Example commands

| Say | Result |
| --- | --- |
| `Open WhatsApp` | WhatsApp opens instantly |
| `Play Arijit Singh on YouTube` | YouTube search opens |
| `Call Mom` | Calls the saved contact |
| `Remind me to drink water in 5 minutes` | Reminder set, with a spoken alert |
| `Create a plan for a Goa trip` | Step-by-step plan checklist |
| `Directions to Delhi` | Google Maps directions |
| `What is 25 plus 30?` | Calculator answer |

## Tech stack

- **React 19 + TypeScript** client, Tailwind CSS v4
- **Typed server actions** (`server/src/actions.ts`) — the free
  rule-based agent engine lives here
- **Drizzle ORM + SQLite** — devices, commands, routines, memories,
  notes, reminders and agent tasks (`server/src/schema.ts`,
  `drizzle/*.sql`)
- Web Speech API for voice recognition and speech synthesis (en-IN)

## Project structure

```
client/src/App.tsx            # whole UI: Control, Agent, Apps, Devices,
                              # Routines, Memory, Notes, Setup tabs,
                              # including the SVG platform logos
client/src/api.ts             # typed RPC client for server actions
server/src/actions.ts         # free AI agent engine + all actions
server/src/schema.ts          # database schema
server/src/sourceSnapshot.ts  # generated source snapshot (for ZIP download)
drizzle/                      # SQL migrations
space.json                    # Muse Space metadata
```

## How to run

This project is a **Muse Space** (TypeScript web artifact):

1. Open it in Muse — it builds and runs as a Space with its own
   database.
2. For local typechecking with [Bun](https://bun.sh):

   ```bash
   bun install
   bun run typecheck
   ```

   Note: `@hatch/space-sdk` is provided by the Muse runtime, so the
   full app runs inside Muse; the client and agent logic itself is
   plain React and TypeScript.

3. On your phone, open the page and add it to the Home Screen — it
   works like an app. Allow microphone permission for voice commands.

## Download source code (owner only)

In the app: **Setup tab → Download source code (ZIP)**. Only the owner
can download it. The ZIP contains the full source code and this
README — **no personal data** (no contacts, notes, reminders or
command history) and **no secrets**.

## Upload to GitHub (private repository)

1. Download the source ZIP from the Setup tab.
2. On [github.com](https://github.com), choose **New repository**,
   name it `ai-device-control`, keep it **Private**, and create it.
3. Choose **Uploading an existing file**, drag in the unzipped files,
   and commit.

## Privacy

Your contacts, notes, reminders, plans, devices, routines and command
history stay in the app's own database and are visible and editable by
the owner only. On the public link, visitors can use the free voice
commands, app launcher, search and dialler, which store nothing; they
cannot see or change the owner's personal data. Personal data is also
never included in the source ZIP or this repository (`app.db` is
git-ignored).
