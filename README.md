# TimeVerse

A digital clock with a calendar, stopwatch, alarm and dark/light themes — built with plain HTML, CSS and JavaScript, no libraries or build step. A college project by [mrfazlerabbi](https://github.com/mrfazlerabbi).

**Live demo:** https://mrfazlerabbi.github.io/TimeVerse/

## Features

- **Live digital clock** — hours, minutes and seconds, with the current weekday highlighted and the date shown below.
- **12-hour / 24-hour format** — switch any time; in 24-hour mode the AM/PM slots show the hours and minutes left in the day.
- **Calendar view** — today's date, weekday, month and year on a calendar card.
- **Stopwatch** — start, pause and reset, timed from timestamps so it doesn't drift.
- **Alarm clock** — set one or more alarms; each can be removed individually, and the alarm sound plays when the time is reached.
- **Time info panel** — time left until the end of the day, and days left until the end of the week (Friday), month and year.
- **Dark and light themes** — an animated sun/moon toggle; your theme and time-format choices are remembered between visits.
- **Full screen mode** and a layout that adapts to phone screens.

## Controls

Open the settings panel with the equalizer icon in the bottom-right corner:

| Icon | What it does |
| --- | --- |
| Calendar / clock | Switch between the clock and calendar views |
| 12 / 24 | Switch between 12-hour and 24-hour format |
| Alarm clock | Open the alarm panel |
| Stopwatch | Open the stopwatch |
| Question mark | Open the time info panel |
| Full screen | Enter or leave full screen |

The sun/moon switch in the bottom-right corner toggles the dark/light theme. The alarm and time info panels close on their own after a few seconds, or tap their icon again to close them.

## Tech stack

- HTML5
- CSS3 (custom properties for theming, flexbox, media queries)
- Vanilla JavaScript (no frameworks, no dependencies)

## Run locally

No build step — just open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
TimeVerse/
├── index.html          # page structure
├── style.css           # themes, layout, responsive rules
├── script.js           # clock, calendar, stopwatch, alarm logic
├── img/                # icons
└── music/              # alarm sound
```

## Note

Alarms only ring while the TimeVerse tab stays open in your browser — closing the tab stops them, just like any web page.
