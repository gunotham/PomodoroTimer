// background/background.js
let timerInterval = null;

let state = {
  status: "idle",
  phase: "focus",
  remainingSeconds: 3,
  currentCycle: 1,
  totalCycles: 4,
  durations: {
    focus: 3,
    shortBreak: 3,
    longBreak: 3
  }
};

function playDing() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    // Create a pleasant, resonant bell tone
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
    
    // Volume envelope: sharp attack, smooth decay
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(1, audioCtx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
    
    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 1.5);
  } catch (e) {
    console.error("Audio play failed:", e);
  }
}

function startTimer() {
  if (state.status === "running") return;
  
  state.status = "running";
  broadcastState();

  timerInterval = setInterval(() => {
    if (state.remainingSeconds > 0) {
      state.remainingSeconds--;
      broadcastState();
    } else {
      onTimerEnd();
    }
  }, 1000);
}

function pauseTimer() {
  if (state.status === "paused" || state.status === "idle") return;
  
  clearInterval(timerInterval);
  timerInterval = null;
  state.status = "paused";
  broadcastState();
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  
  state.status = "idle";
  state.phase = "focus";
  state.currentCycle = 1;
  state.remainingSeconds = state.durations.focus;
  broadcastState();
}

function onTimerEnd() {
  clearInterval(timerInterval);
  timerInterval = null;
  
  playDing(); // Play the sound when the timer finishes
  
  let notificationMessage = "";

  if (state.phase === "focus") {
    if (state.currentCycle < state.totalCycles) {
      state.phase = "shortBreak";
      state.remainingSeconds = state.durations.shortBreak;
      notificationMessage = "Focus complete! Take a short break.";
    } else {
      state.phase = "longBreak";
      state.remainingSeconds = state.durations.longBreak;
      notificationMessage = "Focus cycle complete! Take a long break.";
    }
  } else if (state.phase === "shortBreak") {
    state.phase = "focus";
    state.currentCycle++;
    state.remainingSeconds = state.durations.focus;
    notificationMessage = "Break is over. Time to focus!";
  } else if (state.phase === "longBreak") {
    state.phase = "focus";
    state.currentCycle = 1;
    state.remainingSeconds = state.durations.focus;
    notificationMessage = "Long break is over. Time to start a new cycle!";
  }

  state.status = "idle"; // Require manual start for next phase
  
  browser.notifications.create({
    type: "basic",
    title: "Pomodoro Timer",
    message: notificationMessage,
    iconUrl: browser.runtime.getURL("icons/icon-96.png")
  });

  broadcastState();
}

function broadcastState() {
  // Try sending message to popup. If popup is closed, this will just fail silently.
  browser.runtime.sendMessage({ action: "stateUpdate", state: state }).catch(() => {
    // Ignore error when popup is closed
  });
}

browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getState") {
    sendResponse(state);
  } else if (message.action === "start") {
    startTimer();
    sendResponse(state);
  } else if (message.action === "pause") {
    pauseTimer();
    sendResponse(state);
  } else if (message.action === "reset") {
    resetTimer();
    sendResponse(state);
  }
  return true; // Keep message channel open for async response
});
