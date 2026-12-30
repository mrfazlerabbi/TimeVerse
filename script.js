// TimeVerse — clock, calendar, stopwatch, alarm and time info.
// Plain vanilla JavaScript, no libraries.

// ---------------------------------------------------------------------------
// State (theme and time-format preferences survive a reload via localStorage)
// ---------------------------------------------------------------------------

const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Private browsing etc. — preferences just won't persist.
    }
  },
};

let is24HourFormat = storage.get("timeverse-format") === "24";
let isClockView = true; // true: clock, false: calendar
let isAlarmOpen = false;
let isTimeInfoOpen = false;
let isStopwatchOpen = false;

// ---------------------------------------------------------------------------
// Element references
// ---------------------------------------------------------------------------

const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const amEl = document.getElementById("am");
const pmEl = document.getElementById("pm");
const weekdayEls = document.querySelectorAll(".weekday");
const dateEl = document.getElementById("date");
const monthEl = document.getElementById("month");
const yearEl = document.getElementById("year");

const clockDisplay = document.querySelector(".clock-container");
const calendarDisplay = document.getElementById("calendarContainer");
const stopwatchContainer = document.getElementById("stopwatchContainer");
const alarmContainer = document.getElementById("alarmContainer");
const timeInfoContainer = document.getElementById("timeInfoContainer");

const pad2 = (value) => value.toString().padStart(2, "0");

// ---------------------------------------------------------------------------
// Clock
// ---------------------------------------------------------------------------

function updateClock() {
  const now = new Date();
  const hour24 = now.getHours();

  let displayHour = hour24;
  let isPm = false;
  if (!is24HourFormat) {
    isPm = hour24 >= 12;
    displayHour = hour24 % 12 || 12;
  }

  hoursEl.textContent = pad2(displayHour);
  minutesEl.textContent = pad2(now.getMinutes());
  secondsEl.textContent = pad2(now.getSeconds());

  if (is24HourFormat) {
    // In 24-hour mode the AM/PM slots show the hours and minutes
    // remaining until the end of the day.
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const leftMs = endOfDay - now;
    amEl.textContent = `H${pad2(Math.floor(leftMs / 3_600_000))}`;
    pmEl.textContent = `M${pad2(Math.floor((leftMs % 3_600_000) / 60_000))}`;
    amEl.style.opacity = "0.8";
    pmEl.style.opacity = "0.8";
  } else {
    amEl.textContent = "AM";
    pmEl.textContent = "PM";
    amEl.style.opacity = isPm ? "0.3" : "1";
    pmEl.style.opacity = isPm ? "1" : "0.3";
  }

  const dayIndex = now.getDay();
  weekdayEls.forEach((day, index) => {
    day.classList.toggle("active-day", index === dayIndex);
  });

  dateEl.textContent = pad2(now.getDate());
  monthEl.textContent = pad2(now.getMonth() + 1);
  yearEl.textContent = now.getFullYear();
}

// ---------------------------------------------------------------------------
// Theme toggle (dark by default, light theme is remembered)
// ---------------------------------------------------------------------------

const themeToggle = document.getElementById("themeToggle");

function applyTheme(isLight) {
  document.body.classList.toggle("light-theme", isLight);
  themeToggle.classList.toggle("night-theme", isLight);
}

applyTheme(storage.get("timeverse-theme") === "light");

themeToggle.addEventListener("click", function () {
  const isLight = !document.body.classList.contains("light-theme");
  applyTheme(isLight);
  storage.set("timeverse-theme", isLight ? "light" : "dark");
});

// ---------------------------------------------------------------------------
// 12-hour / 24-hour format toggle
// ---------------------------------------------------------------------------

const toggleFormatBtn = document.getElementById("toggleFormat");
const formatIcon = document.getElementById("formatIcon");

function applyFormatIcon() {
  // The icon shows the format you switch to.
  formatIcon.src = is24HourFormat ? "img/12.png" : "img/24.png";
}

applyFormatIcon();

toggleFormatBtn.addEventListener("click", function () {
  is24HourFormat = !is24HourFormat;
  storage.set("timeverse-format", is24HourFormat ? "24" : "12");
  applyFormatIcon();
  updateClock();
});

// ---------------------------------------------------------------------------
// Settings panel + fullscreen
// ---------------------------------------------------------------------------

const settingsToggle = document.getElementById("settingsToggle");
const settingsPanel = document.getElementById("settingsPanel");

settingsToggle.addEventListener("click", function () {
  settingsPanel.classList.toggle("active");
});

document
  .getElementById("toggleFullscreenBtn")
  .addEventListener("click", function () {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      // Some mobile browsers reject fullscreen — fail quietly.
      document.documentElement.requestFullscreen().catch(() => {});
    }
  });

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

const daysOfWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const monthsOfYear = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function updateCalendar() {
  const today = new Date();
  document.getElementById("calendarDay").textContent =
    daysOfWeek[today.getDay()];
  document.getElementById("calendarDate").textContent = today.getDate();
  document.getElementById("calendarMonth").textContent =
    monthsOfYear[today.getMonth()];
  document.getElementById("calendarYear").textContent = today.getFullYear();
}

// ---------------------------------------------------------------------------
// View toggle (clock / calendar)
// ---------------------------------------------------------------------------

const toggleViewBtn = document.getElementById("toggleViewBtn");
const toggleViewIcon = document.getElementById("toggleViewIcon");

toggleViewBtn.addEventListener("click", function () {
  isClockView = !isClockView;

  clockDisplay.style.display = isClockView ? "block" : "none";
  calendarDisplay.style.display = isClockView ? "none" : "block";
  toggleViewIcon.src = isClockView
    ? "img/calendar-line.png"
    : "img/digital-clock.png";

  // Switching views always leaves the stopwatch.
  stopwatchContainer.style.display = "none";
  isStopwatchOpen = false;
});

// ---------------------------------------------------------------------------
// Stopwatch (timestamp-based, so it does not drift)
// ---------------------------------------------------------------------------

const timerDisplay = document.getElementById("timerDisplay");
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");

let stopwatchElapsedMs = 0; // time banked before the current run
let stopwatchStartedAt = null; // Date.now() of the current run, null if paused
let stopwatchInterval = null;

function renderStopwatch() {
  const totalSeconds = Math.floor(
    (stopwatchElapsedMs +
      (stopwatchStartedAt === null ? 0 : Date.now() - stopwatchStartedAt)) /
      1000
  );
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  timerDisplay.textContent = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

function setStopwatchButtons(running) {
  startTimerBtn.disabled = running;
  startTimerBtn.style.opacity = running ? 0.5 : 1;
  pauseTimerBtn.disabled = !running;
  pauseTimerBtn.style.opacity = running ? 1 : 0.5;
}

startTimerBtn.addEventListener("click", function () {
  if (stopwatchStartedAt !== null) return;
  stopwatchStartedAt = Date.now();
  stopwatchInterval = setInterval(renderStopwatch, 250);
  renderStopwatch();
  setStopwatchButtons(true);
});

pauseTimerBtn.addEventListener("click", function () {
  if (stopwatchStartedAt === null) return;
  stopwatchElapsedMs += Date.now() - stopwatchStartedAt;
  stopwatchStartedAt = null;
  clearInterval(stopwatchInterval);
  renderStopwatch();
  setStopwatchButtons(false);
});

resetTimerBtn.addEventListener("click", function () {
  clearInterval(stopwatchInterval);
  stopwatchElapsedMs = 0;
  stopwatchStartedAt = null;
  renderStopwatch();
  startTimerBtn.disabled = false;
  startTimerBtn.style.opacity = 1;
  pauseTimerBtn.disabled = false;
  pauseTimerBtn.style.opacity = 1;
});

// Stopwatch view toggle
document
  .getElementById("toggleStopwatchBtn")
  .addEventListener("click", function () {
    isStopwatchOpen = !isStopwatchOpen;

    if (isStopwatchOpen) {
      stopwatchContainer.style.display = "block";
      clockDisplay.style.display = "none";
      calendarDisplay.style.display = "none";
    } else {
      stopwatchContainer.style.display = "none";
      clockDisplay.style.display = isClockView ? "block" : "none";
      calendarDisplay.style.display = isClockView ? "none" : "block";
    }
  });

// ---------------------------------------------------------------------------
// Time info panel (auto-hides after 8 seconds)
// ---------------------------------------------------------------------------

const endDayElement = document.getElementById("endDay");
const endWeekElement = document.getElementById("endWeek");
const endMonthElement = document.getElementById("endMonth");
const endYearElement = document.getElementById("endYear");

function updateTimeInfo() {
  const now = new Date();

  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const dayLeftMs = endOfDay - now;
  endDayElement.textContent =
    `${pad2(Math.floor(dayLeftMs / 3_600_000))} : ` +
    `${pad2(Math.floor((dayLeftMs % 3_600_000) / 60_000))} : ` +
    `${pad2(Math.floor((dayLeftMs % 60_000) / 1000))}`;

  // Days left until Friday (the weekend here).
  endWeekElement.textContent = (5 - now.getDay() + 7) % 7;

  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);
  endMonthElement.textContent =
    `${Math.floor((endOfMonth - now) / 86_400_000)} day`;

  const endOfYear = new Date(now.getFullYear(), 11, 31);
  endOfYear.setHours(23, 59, 59, 999);
  endYearElement.textContent =
    `${Math.floor((endOfYear - now) / 86_400_000)} day`;
}

let timeInfoHideTimeout = null;

function closeTimeInfo() {
  timeInfoContainer.style.display = "none";
  isTimeInfoOpen = false;
  clearTimeout(timeInfoHideTimeout);
}

document
  .getElementById("toggleTimeInfoBtn")
  .addEventListener("click", function () {
    if (isTimeInfoOpen) {
      closeTimeInfo();
      return;
    }
    closeAlarm();
    updateTimeInfo();
    timeInfoContainer.style.display = "block";
    isTimeInfoOpen = true;
    timeInfoHideTimeout = setTimeout(closeTimeInfo, 8000);
  });

// ---------------------------------------------------------------------------
// Alarm panel (auto-hides after 10 seconds) and alarms
// ---------------------------------------------------------------------------

const alarmTimeInput = document.getElementById("alarmTimeInput");
const alarmsList = document.getElementById("alarmsList");
const setAlarmBtn = document.getElementById("setAlarmBtn");
const alarmSound = document.getElementById("alarmSound");

// Each alarm: { time: "HH:MM", element: <li> }
const alarms = [];

function removeAlarm(alarm) {
  const index = alarms.indexOf(alarm);
  if (index !== -1) alarms.splice(index, 1);
  alarm.element.remove();
}

function addAlarm() {
  const time = alarmTimeInput.value;
  if (!time) return;
  if (alarms.some((alarm) => alarm.time === time)) {
    alarmTimeInput.value = "";
    return; // already set — no duplicates
  }

  const item = document.createElement("li");
  const label = document.createElement("span");
  label.textContent = time;
  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "alarm-remove-btn";
  removeBtn.textContent = "×";
  removeBtn.setAttribute("aria-label", `Remove alarm at ${time}`);

  const alarm = { time, element: item };
  removeBtn.addEventListener("click", () => removeAlarm(alarm));

  item.append(label, removeBtn);
  alarmsList.appendChild(item);
  alarms.push(alarm);
  alarmTimeInput.value = "";
}

setAlarmBtn.addEventListener("click", addAlarm);
alarmTimeInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") addAlarm();
});

function checkAlarms() {
  const now = new Date();
  const currentTime = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;

  // Collect first, then remove — never mutate the list while iterating it.
  const due = alarms.filter((alarm) => alarm.time === currentTime);
  if (due.length === 0) return;

  due.forEach(removeAlarm);
  alarmSound.currentTime = 0;
  alarmSound.play().catch(() => {
    // Browsers may block sound before the user interacts with the page.
  });
}

let alarmHideTimeout = null;

function closeAlarm() {
  alarmContainer.style.display = "none";
  isAlarmOpen = false;
  clearTimeout(alarmHideTimeout);
}

document
  .getElementById("toggleAlarmBtn")
  .addEventListener("click", function () {
    if (isAlarmOpen) {
      closeAlarm();
      return;
    }
    closeTimeInfo();
    alarmContainer.style.display = "block";
    isAlarmOpen = true;
    alarmHideTimeout = setTimeout(closeAlarm, 10000);
  });

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

updateClock();
updateCalendar();
updateTimeInfo();

setInterval(updateClock, 1000);
setInterval(updateTimeInfo, 1000);
setInterval(checkAlarms, 1000);
