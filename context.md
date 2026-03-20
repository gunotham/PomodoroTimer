# Pomodoro Timer — Firefox Extension

## Overview
A Firefox browser extension that helps users manage their time using the Pomodoro Technique. Built with vanilla HTML, CSS, and JavaScript using **Manifest V2**.

## Project Structure

```text
pomodoro timer/
├── manifest.json            # Extension manifest (entry point)
├── package.json             # npm config & web-ext scripts
├── .gitignore               # Ignores node_modules, web-ext-artifacts
├── context.md               # This file — project context & conventions
├── implementation_plan.md   # Living implementation plan for all features
├── icons/                   # Extension icons (48×48, 96×96 PNGs)
├── popup/                   # Browser action popup (main UI)
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── background/              # Persistent background script
│   └── background.js
├── content/                 # Content scripts injected into web pages
│   ├── content.js
│   └── content.css
└── options/                 # Options / settings page
    ├── options.html
    ├── options.css
    └── options.js
```

## Tech Stack

- **HTML / CSS / JavaScript** — no frameworks
- **Firefox Manifest V2** (`browser.*` APIs)
- **`web-ext`** — Mozilla's CLI for dev, lint, and build
- **`browser.storage.local`** for persisting data (sessions, settings)
- **`browser.notifications`** for alerting users on session changes

## Default Pomodoro Rules
| Phase         | Duration |
|---------------|----------|
| Focus         | 25 min   |
| Short Break   | 5 min    |
| Long Break    | 15 min   |
| Cycles before long break | 4 |

## Features (in order of implementation)
1. **Default Pomodoro Timer** — core countdown with cycle management
2. **Session History & Focus Tracking** — log completed sessions, show total hours
3. **Cycle Progress Display** — visual indicator of current cycle position
4. **Custom Cycle Timings** — let users override default durations

## Conventions

### Code Style
- Use **`const`** and **`let`** — never `var`
- Use **arrow functions** where appropriate
- Keep functions small and single-purpose
- Add brief comments for non-obvious logic

### File Responsibility
| File | Role |
|------|------|
| `popup/popup.js` | UI rendering, button handlers, display updates |
| `background/background.js` | Timer logic, state management, notifications |
| `options/options.js` | Settings form, save/load user preferences |
| `content/content.js` | Reserved for future page-level features |

### State Management
- Timer state (running/paused, remaining time, current phase, cycle count) lives in the **background script**
- The popup **reads** state from background on open and **sends messages** to control the timer
- Communication between popup ↔ background uses **`browser.runtime.sendMessage`** / **`browser.runtime.onMessage`**

### Storage Schema (`browser.storage.local`)
```json
{
  "settings": {
    "focusDuration": 25,
    "shortBreakDuration": 5,
    "longBreakDuration": 15,
    "cyclesBeforeLongBreak": 4
  },
  "sessions": [
    {
      "date": "2026-03-20",
      "type": "focus",
      "duration": 25,
      "completedAt": "2026-03-20T12:25:00"
    }
  ]
}
```

### Development Workflow

1. Work on **one feature at a time** — do not mix features
2. Each feature follows: **plan → implement → test → polish**
3. Use `web-ext` commands for development:

| Command | What it does |
| --- | --- |
| `npm run dev` | Launches Firefox with the extension loaded, auto-reloads on file changes |
| `npm run lint` | Lints the manifest and source for common mistakes |
| `npm run build` | Packages the extension into a `.zip` in `web-ext-artifacts/` |

### Naming
- CSS classes: `kebab-case` (e.g. `timer-display`, `cycle-indicator`)
- JS variables/functions: `camelCase` (e.g. `startTimer`, `currentCycle`)
- Storage keys: `camelCase`
- File names: `lowercase` (e.g. `popup.js`, `background.js`)
