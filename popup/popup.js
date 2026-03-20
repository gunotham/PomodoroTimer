const phaseLabel = document.getElementById("phase-label");
const timeDisplay = document.getElementById("time-display");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");
const dots = document.querySelectorAll(".dot");

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function updateUI(state) {
  // Update phase label
  const phaseNames = {
    focus: "Focus",
    shortBreak: "Short Break",
    longBreak: "Long Break"
  };
  phaseLabel.textContent = phaseNames[state.phase];

  // Update time display
  timeDisplay.textContent = formatTime(state.remainingSeconds);

  // Update buttons
  if (state.status === "running") {
    startBtn.classList.add("hidden");
    pauseBtn.classList.remove("hidden");
  } else {
    startBtn.classList.remove("hidden");
    pauseBtn.classList.add("hidden");
  }

  // Update cycle indicator
  dots.forEach((dot, index) => {
    if (index < state.currentCycle) {
      dot.classList.add("active");
    } else {
      dot.classList.remove("active");
    }
    
    // special styling for break
    if (state.phase !== "focus" && index === state.currentCycle - 1) {
      dot.style.backgroundColor = "#4caf50"; // Green for break
    } else if (dot.classList.contains("active")) {
      dot.style.backgroundColor = ""; // Reset to default active (red)
    }
  });
}

// Initial state fetch
browser.runtime.sendMessage({ action: "getState" }).then(updateUI);

// Listen for state updates from background
browser.runtime.onMessage.addListener((message) => {
  if (message.action === "stateUpdate") {
    updateUI(message.state);
  }
});

// Button listeners
startBtn.addEventListener("click", () => {
  browser.runtime.sendMessage({ action: "start" }).then(updateUI);
});

pauseBtn.addEventListener("click", () => {
  browser.runtime.sendMessage({ action: "pause" }).then(updateUI);
});

resetBtn.addEventListener("click", () => {
  browser.runtime.sendMessage({ action: "reset" }).then(updateUI);
});
