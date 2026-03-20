# Implementation Plan

> This is a living document. Each feature's plan is added here before implementation begins, so any contributor or LLM has full context.

---

## Feature 1: Default Pomodoro Timer

**Goal:** Build a working Pomodoro timer with start/pause/reset controls, automatic phase transitions (focus → break → focus …), and browser notifications.

### Architecture

```
popup/popup.js  ──sendMessage──▶  background/background.js
                ◀──response─────
```

- **`background/background.js`** owns all timer state and logic. It runs persistently so the timer survives popup close/reopen.
- **`popup/popup.js`** is a thin UI layer. On open it fetches state from background; buttons send commands via messaging.

### Timer State (in background script)

```js
{
  status: "idle" | "running" | "paused",
  phase: "focus" | "shortBreak" | "longBreak",
  remainingSeconds: Number,
  currentCycle: Number,       // 1–4
  totalCycles: 4,
  durations: {                // in seconds
    focus: 1500,
    shortBreak: 300,
    longBreak: 900
  }
}
```

### Message Protocol (popup ↔ background)

| Command (popup → bg) | Response (bg → popup) |
|---|---|
| `{ action: "getState" }` | Full timer state object |
| `{ action: "start" }` | Updated state |
| `{ action: "pause" }` | Updated state |
| `{ action: "reset" }` | Updated state |

### Phase Transition Logic

```
1. Focus (25 min) → Short Break (5 min)      cycle 1
2. Focus (25 min) → Short Break (5 min)      cycle 2
3. Focus (25 min) → Short Break (5 min)      cycle 3
4. Focus (25 min) → Long Break (15 min)      cycle 4
   → Reset to cycle 1
```

- On timer reaching 0:
  1. Send a `browser.notifications.create()` alert
  2. Determine next phase based on current phase & cycle count
  3. Auto-load the next phase duration but **do not auto-start** (user starts manually)

### Implementation Steps

#### Step 1 — Background Timer Engine (`background/background.js`)
- Define the state object with defaults
- Implement `startTimer()` — uses `setInterval` (1 s tick), decrements `remainingSeconds`
- Implement `pauseTimer()` — clears the interval
- Implement `resetTimer()` — clears interval, resets state to idle/focus/cycle 1
- Implement `onTimerEnd()` — handles phase transition, fires notification
- Listen for messages via `browser.runtime.onMessage` and dispatch to handlers

#### Step 2 — Popup UI (`popup/popup.html` + `popup/popup.css`)
- Layout: phase label, MM:SS display, Start/Pause + Reset buttons, cycle dots (4 circles)
- CSS: clean, centered, dark theme, readable typography

#### Step 3 — Popup Logic (`popup/popup.js`)
- On popup open: send `getState`, render UI from response
- Button handlers: send `start` / `pause` / `reset` messages
- Poll or listen for state updates to keep the display in sync while popup is open

#### Step 4 — Notifications
- Add `"notifications"` to `manifest.json` permissions
- In `background.js`, call `browser.notifications.create()` with a message like _"Focus session complete — time for a break!"_

#### Step 5 — Testing & Polish
- Load in Firefox via `about:debugging`
- Verify: timer counts down, persists when popup is closed, phase transitions work, notifications fire, cycle count resets after long break

### Files Modified

| File | Changes |
|------|---------|
| `background/background.js` | Timer engine, state, message listener, notifications |
| `popup/popup.html` | Timer display layout, buttons, cycle indicator |
| `popup/popup.css` | Dark theme styling |
| `popup/popup.js` | Fetch state, button handlers, UI updates |
| `manifest.json` | Add `"notifications"` permission |

---

<!-- Future features will be appended below this line -->
