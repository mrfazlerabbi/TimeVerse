// GLOBAL VARIABLES-----------------

let is24HourFormat = false;
let isClockActive = true;
let isAlarmVisible = true;
let isTimeInfoVisible = true;
let isStopwatchVisible = true;

// Timer variables
let [seconds, minutes, hours] = [0, 0, 0];
let timerInterval = null;

// Alarm variables
let alarmsArray = [];

// CLOCK FUNCTIONS-------------------

function updateClock() {
  const now = new Date();
  const hour24 = now.getHours();
  let min = now.getMinutes().toString().padStart(2, 0);
  let sec = now.getSeconds().toString().padStart(2, 0);

  let displayHour = hour24;
  let isPm = false;

  if (!is24HourFormat) {
    isPm = hour24 >= 12;
    displayHour = hour24 % 12;
    if (displayHour === 0) {
      displayHour = 12;
    }
  }

  document.getElementById("hours").textContent = displayHour
    .toString()
    .padStart(2, 0);
  document.getElementById("minutes").textContent = min;
  document.getElementById("seconds").textContent = sec;

  // AM/PM display
  const amElement = document.getElementById("am");
  const pmElement = document.getElementById("pm");

  // End of day calculation for 24-hour format
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const dayLeftMs = endOfDay - now;
  const dayHours = Math.floor(dayLeftMs / (1000 * 60 * 60))
    .toString()
    .padStart(2, 0);
  const dayMinutes = Math.floor((dayLeftMs % (1000 * 60 * 60)) / (1000 * 60))
    .toString()
    .padStart(2, 0);

  if (is24HourFormat) {
    if (amElement && pmElement) {
      pmElement.innerText = `M${dayMinutes}`;
      amElement.innerText = `H${dayHours}`;
      amElement.style.opacity = "0.8";
      pmElement.style.opacity = "0.8";
    }
  } else {
    if (amElement && pmElement) {
      amElement.innerText = "AM";
      pmElement.innerText = `PM`;
      amElement.style.opacity = isPm ? "0.3" : "1";
      pmElement.style.opacity = isPm ? "1" : "0.3";
    }
  }

  // Weekday highlight
  const dayIndex = now.getDay();
  const days = document.querySelectorAll(".weekday");
  days.forEach((day, index) => {
    day.classList.toggle("active-day", index === dayIndex);
  });

  // Date display
  document.getElementById("date").textContent = now
    .getDate()
    .toString()
    .padStart(2, 0);
  document.getElementById("month").textContent = now.getMonth() + 1;
  document.getElementById("year").textContent = now.getFullYear();
}

// THEME TOGGLE-------------------

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", function () {
  document.body.classList.toggle("light-theme");
  this.classList.toggle("night-theme");
});

// TIME FORMAT TOGGLE-------------------

const toggleFormatBtn = document.getElementById("toggleFormat");
const formatIcon = document.getElementById("formatIcon");
const icon12 = "img/12.png";
const icon24 = "img/24.png";

if (toggleFormatBtn) {
  toggleFormatBtn.addEventListener("click", function () {
    is24HourFormat = !is24HourFormat;
    formatIcon.src = is24HourFormat ? icon12 : icon24;
    updateClock();
  });
}

// SETTINGS PANEL TOGGLE-------------------

const settingsToggle = document.getElementById("settingsToggle");
const settingsPanel = document.getElementById("settingsPanel");

settingsToggle.addEventListener("click", function () {
  settingsPanel.classList.toggle("active");
});

// FULLSCREEN TOGGLE-------------------

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}

const fullscreenBtn = document.getElementById("toggleFullscreenBtn");
fullscreenBtn.addEventListener("click", toggleFullscreen);

// CALENDAR FUNCTIONS-------------------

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
  const dayIndex = today.getDay();
  document.getElementById("calendarDay").innerText = daysOfWeek[dayIndex];
  document.getElementById("calendarDate").innerText = today.getDate();
  document.getElementById("calendarMonth").innerText =
    monthsOfYear[today.getMonth()];
  document.getElementById("calendarYear").innerText = today.getFullYear();
}

// VIEW TOGGLE (CLOCK/CALENDAR)-------------------

const toggleViewBtn = document.getElementById("toggleViewBtn");
const toggleViewIcon = document.getElementById("toggleViewIcon");
const clockDisplay = document.querySelector(".clock-container");
const calendarDisplay = document.getElementById("calendarContainer");
const clockIcon = "img/digital-clock.png";
const calendarIcon = "img/calendar-line.png";

toggleViewBtn.addEventListener("click", function () {
  isClockActive = !isClockActive;

  if (isClockActive) {
    clockDisplay.style.display = "block";
    calendarDisplay.style.display = "none";
    toggleViewIcon.src = calendarIcon;
  } else {
    clockDisplay.style.display = "none";
    calendarDisplay.style.display = "block";
    toggleViewIcon.src = clockIcon;
  }

  // Hide stopwatch when switching views
  stopwatchContainer.style.display = "none";
  isStopwatchVisible = false;
});

// STOPWATCH FUNCTIONS-------------------

const timerDisplay = document.getElementById("timerDisplay");
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");

function stopwatchTick() {
  seconds++;
  if (seconds == 60) {
    seconds = 0;
    minutes++;
    if (minutes == 60) {
      minutes = 0;
      hours++;
    }
  }
  let h = hours < 10 ? "0" + hours : hours;
  let m = minutes < 10 ? "0" + minutes : minutes;
  let s = seconds < 10 ? "0" + seconds : seconds;
  timerDisplay.innerHTML = `${h}:${m}:${s}`;
}

function startStopwatch() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
  }
  timerInterval = setInterval(stopwatchTick, 1000);
}

startTimerBtn.addEventListener("click", function () {
  startStopwatch();
  startTimerBtn.disabled = true;
  startTimerBtn.style.opacity = 0.5;
  pauseTimerBtn.disabled = false;
  pauseTimerBtn.style.opacity = 1;
});

pauseTimerBtn.addEventListener("click", function () {
  clearInterval(timerInterval);
  pauseTimerBtn.disabled = true;
  startTimerBtn.disabled = false;
  startTimerBtn.style.opacity = 1;
  pauseTimerBtn.style.opacity = 0.5;
});

resetTimerBtn.addEventListener("click", function () {
  clearInterval(timerInterval);
  [seconds, minutes, hours] = [0, 0, 0];
  timerDisplay.innerHTML = "00:00:00";
  pauseTimerBtn.disabled = false;
  startTimerBtn.disabled = false;
  startTimerBtn.style.opacity = 1;
  pauseTimerBtn.style.opacity = 1;
});

// STOPWATCH TOGGLE-------------------

const toggleStopwatchBtn = document.getElementById("toggleStopwatchBtn");
const stopwatchContainer = document.getElementById("stopwatchContainer");

function toggleStopwatch() {
  isStopwatchVisible = !isStopwatchVisible;

  if (isStopwatchVisible) {
    stopwatchContainer.style.display = "block";
    clockDisplay.style.display = "none";
    calendarDisplay.style.display = "none";
  } else {
    stopwatchContainer.style.display = "none";
    if (isClockActive) {
      clockDisplay.style.display = "block";
    } else {
      calendarDisplay.style.display = "block";
    }
  }
}

toggleStopwatchBtn.addEventListener("click", toggleStopwatch);

// TIME INFO FUNCTIONS-------------------

const endDayElement = document.getElementById("endDay");
const endWeekElement = document.getElementById("endWeek");
const endMonthElement = document.getElementById("endMonth");
const endYearElement = document.getElementById("endYear");

function updateTimeInfo() {
  const now = new Date();

  // End of day
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  const dayLeftMs = endOfDay - now;
  const dayHours = Math.floor(dayLeftMs / (1000 * 60 * 60))
    .toString()
    .padStart(2, 0);
  const dayMinutes = Math.floor((dayLeftMs % (1000 * 60 * 60)) / (1000 * 60))
    .toString()
    .padStart(2, 0);
  const daySec = Math.floor((dayLeftMs % (1000 * 60)) / 1000)
    .toString()
    .padStart(2, 0);
  endDayElement.innerText = `${dayHours} : ${dayMinutes} : ${daySec}`;

  // End of week (days to Friday)
  const today = now.getDay();
  const weekend = 5; // Friday
  const daysToFriday = (weekend - today + 7) % 7;
  endWeekElement.innerText = daysToFriday;

  // End of month
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);
  const monthLeftMs = endOfMonth - now;
  const monthDays = Math.floor(monthLeftMs / (1000 * 60 * 60 * 24));
  endMonthElement.innerText = `${monthDays} day`;

  // End of year
  const endOfYear = new Date(now.getFullYear(), 11, 31);
  endOfYear.setHours(23, 59, 59, 999);
  const yearLeftMs = endOfYear - now;
  const yearDays = Math.floor(yearLeftMs / (1000 * 60 * 60 * 24));
  endYearElement.innerText = `${yearDays} day`;
}

// TIME INFO TOGGLE-------------------

const toggleTimeInfoBtn = document.getElementById("toggleTimeInfoBtn");
const timeInfoContainer = document.getElementById("timeInfoContainer");
let timeInfoHideTimeout;

toggleTimeInfoBtn.addEventListener("click", function () {
  isTimeInfoVisible = !isTimeInfoVisible;

  if (isTimeInfoVisible) {
    timeInfoContainer.style.display = "none";
    clearInterval(updateTimeInfo);
  } else {
    timeInfoContainer.style.display = "block";

    // Hide alarm if visible
    if (!isAlarmVisible) {
      alarmContainer.style.display = "none";
      isAlarmVisible = true;
      clearTimeout(alarmHideTimeout);
    }

    // Auto-hide after 8 seconds
    timeInfoHideTimeout = setTimeout(() => {
      timeInfoContainer.style.display = "none";
      isTimeInfoVisible = true;
    }, 8000);
  }
});

// ALARM FUNCTIONS-------------------

const alarmTimeInput = document.getElementById("alarmTimeInput");
const alarmsList = document.getElementById("alarmsList");
const setAlarmBtn = document.getElementById("setAlarmBtn");

alarmTimeInput.addEventListener("change", function () {
  let alarmTime = this.value;
  if (!alarmTime) return;

  let li = document.createElement("li");
  li.textContent = alarmTime;
  alarmsArray.push({ time: alarmTime, element: li });
  alarmsList.appendChild(li);
});

setAlarmBtn.addEventListener("click", function () {
  alarmTimeInput.value = "";
});

function checkAlarms() {
  let now = new Date();
  let h = now.getHours().toString().padStart(2, "0");
  let m = now.getMinutes().toString().padStart(2, "0");
  let currentTime = `${h}:${m}`;

  alarmsArray.forEach((alarm, index) => {
    if (alarm.time === currentTime) {
      document.getElementById("alarmSound").play();
      alarmsArray.splice(index, 1);
      alarmsList.removeChild(alarm.element);
    }
  });
}

// ALARM TOGGLE-------------------

const toggleAlarmBtn = document.getElementById("toggleAlarmBtn");
const alarmContainer = document.getElementById("alarmContainer");
let alarmHideTimeout;

toggleAlarmBtn.addEventListener("click", function () {
  if (isAlarmVisible) {
    alarmContainer.style.display = "block";
    isAlarmVisible = false;

    // Hide time info if visible
    if (!isTimeInfoVisible) {
      timeInfoContainer.style.display = "none";
      isTimeInfoVisible = true;
      clearInterval(updateTimeInfo);
    }

    // Auto-hide after 10 seconds
    alarmHideTimeout = setTimeout(() => {
      alarmContainer.style.display = "none";
      isAlarmVisible = true;
    }, 10000);
  } else {
    alarmContainer.style.display = "none";
    isAlarmVisible = true;
    clearTimeout(alarmHideTimeout);
  }
});

// INITIALIZATION & INTERVALS-------------------

// Initial updates
updateClock();
updateCalendar();
updateTimeInfo();

// Set intervals
setInterval(updateClock, 1000);
setInterval(updateTimeInfo, 1000);
setInterval(checkAlarms, 1000);
