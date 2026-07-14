// Get HTML elements
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const millisecondsEl = document.getElementById("milliseconds");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");
const lapsList = document.getElementById("lapsList");
const lapsCount = document.getElementById("lapsCount");
const startLabel = startBtn.querySelector(".btn-label");

// Timer variables
let isRunning = false;      // true when timer is counting
let isPaused = false;       // true when timer is paused
let startTime = 0;          // when current run started (performance.now())
let pausedTime = 0;         // saved time when paused (in milliseconds)
let timerId = null;         // stores requestAnimationFrame id
let laps = [];              // list of recorded lap times

// Add zero in front of single digits (e.g. 5 -> "05")
function pad(num, size) {
  return String(num).padStart(size, "0");
}

// Convert milliseconds to HH:MM:SS:MS string
function formatTime(ms) {
  const milliseconds = Math.floor(ms % 1000);
  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  return `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(seconds, 2)}:${pad(milliseconds, 3)}`;
}

// Show time on screen
function showTime(ms) {
  const milliseconds = Math.floor(ms % 1000);
  const totalSeconds = Math.floor(ms / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  hoursEl.textContent = pad(hours, 2);
  minutesEl.textContent = pad(minutes, 2);
  secondsEl.textContent = pad(seconds, 2);
  millisecondsEl.textContent = pad(milliseconds, 3);
}

// Get current elapsed time using performance.now() for accuracy
function getElapsedTime() {
  if (isRunning) {
    return pausedTime + (performance.now() - startTime);
  }
  return pausedTime;
}

// Update display every frame while running
function updateTimer() {
  showTime(getElapsedTime());

  if (isRunning) {
    timerId = requestAnimationFrame(updateTimer);
  }
}

// START or RESUME button
function startTimer() {
  if (isRunning) return;

  startTime = performance.now();
  isRunning = true;
  isPaused = false;

  updateButtons();
  updateTimer();
}

// PAUSE button – save time and stop counting
function pauseTimer() {
  if (!isRunning) return;

  pausedTime = getElapsedTime();
  isRunning = false;
  isPaused = true;

  if (timerId) {
    cancelAnimationFrame(timerId);
    timerId = null;
  }

  showTime(pausedTime);
  updateButtons();
}

// RESET button – go back to 00:00:00
function resetTimer() {
  isRunning = false;
  isPaused = false;
  pausedTime = 0;
  startTime = 0;
  laps = [];

  if (timerId) {
    cancelAnimationFrame(timerId);
    timerId = null;
  }

  showTime(0);
  renderLaps();
  updateButtons();
}

// LAP button – save current time to the list
function addLap() {
  if (!isRunning) return;

  const currentTime = getElapsedTime();
  laps.unshift({
    number: laps.length + 1,
    time: formatTime(currentTime),
  });

  renderLaps();
}

// Enable/disable buttons based on timer state
function updateButtons() {
  if (isRunning) {
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    lapBtn.disabled = false;
    startLabel.textContent = "Start";
    startBtn.classList.remove("is-resume");
  } else if (isPaused) {
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = true;
    startLabel.textContent = "Resume";
    startBtn.classList.add("is-resume");
  } else {
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = true;
    startLabel.textContent = "Start";
    startBtn.classList.remove("is-resume");
  }
}

// Show lap times in the list
function renderLaps() {
  lapsCount.textContent = laps.length === 1 ? "1 lap" : `${laps.length} laps`;

  if (laps.length === 0) {
    lapsList.innerHTML =
      '<li class="laps-empty">No laps recorded yet. Press Lap while the timer is running.</li>';
    return;
  }

  lapsList.innerHTML = laps
    .map(
      (lap) => `
      <li class="lap-item">
        <span class="lap-number">Lap ${lap.number}</span>
        <span class="lap-time">${lap.time}</span>
      </li>
    `
    )
    .join("");
}

// Button click events
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
lapBtn.addEventListener("click", addLap);
resetBtn.addEventListener("click", resetTimer);

// Start with 00:00:00 on screen
showTime(0);
updateButtons();
renderLaps();
