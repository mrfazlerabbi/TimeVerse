let is24HourFormat = false;

function runTime() {
    const new_date = new Date();
    const hour24 = new_date.getHours();
    let min = new_date.getMinutes().toString().padStart(2, 0);
    let sec = new_date.getSeconds().toString().padStart(2, 0);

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
    document.getElementById("min").textContent = min;
    document.getElementById("sec").textContent = sec;

    // AM / PM
    const isPM = hour24 >= 12;
    let amElement = document.getElementById("am");
    let pmElement = document.getElementById("pm");

    //end of day
    const now = new Date();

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
    const dayIndex = new_date.getDay();
    const days = document.querySelectorAll(".day");
    days.forEach((d, i) => {
        d.classList.toggle("active-day", i === dayIndex);
    });

    document.getElementById("date").textContent = new_date
      .getDate()
      .toString()
      .padStart(2, 0);
    document.getElementById("month").textContent = new_date.getMonth() + 1;
    document.getElementById("year").textContent = new_date.getFullYear();
}
runTime();
//theme toggle============

const themeSwitcher = document.getElementById("theme-switcher-grid");

themeSwitcher.addEventListener("click", function () {
  document.body.classList.toggle("light-theme");
  this.classList.toggle("night-theme");
});

//time formate toggle============

const toggleFormate = document.getElementById("toggleFormate");
const formatIcon = document.getElementById("formatIcon");
const tf12 = "img/12.png";
const tf24 = "img/24.png";

if (toggleFormate) {
    toggleFormate.addEventListener("click", function () {
        is24HourFormat = !is24HourFormat;
        if (is24HourFormat) {
            formatIcon.src = tf12;
        } else {
            formatIcon.src = tf24;
        }
        runTime();
    });
}
setInterval(runTime, 1000);

//das---

const dasIcon = document.getElementById("das");
const settinBox = document.getElementById("setting");

dasIcon.addEventListener("click", function () {
    settinBox.classList.toggle("active");
});

//full screen---

function fullScreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

const fullS = document.getElementById("fullScreen");
fullS.addEventListener("click", fullScreen);

//calender----

const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];
const months = [
    "january",
    "February",
    "March",
    "April",
    "May",
    "june",
    "july",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const toDay = new Date();

const dayIndex = toDay.getDay();
document.getElementById("c-day").innerText = days[dayIndex];
const date = toDay.getDate();
document.getElementById("c-date").innerText = date;
const monthIndex = toDay.getMonth();
document.getElementById("c-month").innerText = months[monthIndex];
const year = toDay.getFullYear();
document.getElementById("c-year").innerText = year;

//calender to time

const switchBtn = document.querySelector("#switch-btn");
const switchIcon = document.querySelector("#switch-icon");
const clockdisplay = document.querySelector(".clock-container");
const calenderDisplay = document.querySelector("#calender-box");

let isClockActive = true;

const clockPathI = "img/digital-clock.png";
const calenderPathI = "img/calendar-line.png";

switchBtn.addEventListener("click", function () {
    isClockActive = !isClockActive;

    if (isClockActive) {
        clockdisplay.style.display = "block";
        calenderDisplay.style.display = "none";

        switchIcon.src = calenderPathI;
    } else {
        clockdisplay.style.display = "none";
        clearInterval(runTime);
        calenderDisplay.style.display = "block";

        switchIcon.src = clockPathI;
    }
    stop_watch.style.display = "none";
    s500 = false;
});

// ==== stop watch

let display_time = document.querySelector("#timerDisplay");
let play_timer = document.getElementById("startTimerBtn");
let stop_timer = document.getElementById("pauseTimerBtn");
let reset_timer = document.getElementById("resetTimer");

let [seconds, minutes, hours] = [0, 0, 0];
let timers = null;

function stopWatch() {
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
    display_time.innerHTML = `${h}:${m}:${s}`;
}

function watchStart() {
    if (!timers == null) {
        clearInterval(timers);
    }
    timers = setInterval(stopWatch, 1000);
}

play_timer.addEventListener("click", function () {
    watchStart();
    play_timer.disabled = true;
    play_timer.style.opacity = 0.5;
    stop_timer.disabled = false;
    stop_timer.style.opacity = 1;
});
stop_timer.addEventListener("click", function () {
    clearInterval(timers);
    stop_timer.disabled = true;
    play_timer.disabled = false;
    play_timer.style.opacity = 1;
    stop_timer.style.opacity = 0.5;
});

reset_timer.addEventListener("click", function () {
    clearInterval(timers);
    [seconds, minutes, hours] = [0, 0, 0];
    display_time.innerHTML = "00:00:00";
    stop_timer.disabled = false;
    play_timer.disabled = false;
    play_timer.style.opacity = 1;
    stop_timer.style.opacity = 1;
});

let stop_watch_icon = document.querySelector("#TimerW");
let stop_watch = document.querySelector("#stop-watch-main");
let s500 = true;

function abc() {
    s500 = !s500;
    if (s500) {
        stop_watch.style.display = "block";
        clockdisplay.style.display = "none";
        calenderDisplay.style.display = "none";
    } else {
        stop_watch.style.display = "none";
        if (isClockActive) {
            clockdisplay.style.display = "block";
        } else {
            calenderDisplay.style.display = "block";
        }
    }
}

stop_watch_icon.addEventListener("click", abc);

//end of day, week, month, year

let endDay = document.getElementById("endDay");
let endWeek = document.getElementById("endWeek");
let endMonth = document.getElementById("endMonth");
let endYear = document.getElementById("endYear");
let endOFDmY = document.getElementById("endOFDmY");
let alarm_box_display = document.getElementById("alarm-box-main");
let time_container = document.getElementById("time-container");

function endOfDay() {
    const now = new Date();

    //end of day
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
    endDay.innerText = `${dayHours} : ${dayMinutes} : ${daySec}`;

    //end of week
    const d = new Date();
    const today = d.getDay();
    const weekend = 5;

    const days_to_friday = (weekend - today + 7) % 7;

    endWeek.innerText = days_to_friday;

    // end of month
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);
    const monthLeftMs = endOfMonth - now;

    const monthDays = Math.floor(monthLeftMs / (1000 * 60 * 60 * 24));
    endMonth.innerText = `${monthDays} day`;

    // end of year
    const endOfYear = new Date(now.getFullYear(), 11, 31);
    endOfYear.setHours(23, 59, 59, 999);
    const yearLeftMs = endOfYear - now;

    const yearDays = Math.floor(yearLeftMs / (1000 * 60 * 60 * 24));
    endYear.innerText = `${yearDays} day`;
}

setInterval(endOfDay, 1000);

let end = true;
let hideTimeout1;
endOFDmY.addEventListener("click", function () {
    end = !end;
    if (end) {
        time_container.style.display = "none";
        clearInterval(endOfDay);
    } else {
        time_container.style.display = "block";
        if (!alarm_display == true) {
          alarm_box_display.style.display = "none";
            alarm_display == false;
            clearTimeout(hideTimeout1)
        }
        hideTimeout1 = setTimeout(() => {
            time_container.style.display = "none";
            end = true;
        }, 8000);
    }
});



// alarm setting...


let alarmTimeInput = document.querySelector("#alarmTimeInput");
let alarmsList = document.getElementById("alarmsList");


let addalarmArray = [];

alarmTimeInput.addEventListener("change", function () {
  let alarmTime = this.value;
  if (!alarmTime) return;

  let li = document.createElement("li");
  li.textContent = alarmTime;
  addalarmArray.push({ time: alarmTime, element: li });
  alarmsList.appendChild(li);
});

document.querySelector("#setAlarmBtn").addEventListener("click", function () {
  alarmTimeInput.value = "";
});

function cheekAlarm() {
  let newTime = new Date();
  let h = newTime.getHours().toString().padStart(2, "0");
  let m = newTime.getMinutes().toString().padStart(2, "0");
  let time = `${h}:${m}`;
  addalarmArray.forEach((alarm, index) => {
    if (alarm.time === time) {
      document.getElementById("alarmSound").play();
      addalarmArray.splice(index, 1);

      alarmsList.removeChild(alarm.element);
    }
  });
}

cheekAlarm();
setInterval(cheekAlarm, 1000);


let alarm_set = document.querySelector("#AlarmNow");
// let alarm_box_display = document.getElementById("alarm-box-main");

let alarm_display = true;
let hideTimeout2;
alarm_set.addEventListener('click', function () {
    if (alarm_display) {
        alarm_box_display.style.display = 'block';
        alarm_display = false;

        if (!end == true) {
            time_container.style.display = "none";
            end = true;
            clearInterval(endOfDay);
        }

        hideTimeout2 = setTimeout(() => {
            alarm_box_display.style.display = "none";
            alarm_display = true;
        }, 10000);
    } else {
        alarm_box_display.style.display = "none";
        alarm_display = true;
        clearTimeout(hideTimeout2);
    }
})

//update title

// function update_title() {
//     let date = new Date().toLocaleTimeString('es-US', {
//         hour: "2-digit",
//         minute: "2-digit",
//         second: "2-digit",
//         hour12: true
// });
//     document.title = "Live time | " + date;
// }
// setInterval(update_title, 1000);
// update_title();
