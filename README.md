# Sprint Week

Plan your job search in weekly sprints, with focus blocks and a Friday review. Free, private and offline.

**Use it:** https://thomascherickal.github.io/sprint-week/

![Sprint Week on a desktop screen](./docs/screenshots/desktop.webp)

## What it does

Sprint Week is a companion to Chapter 9 of [RECRUITED](https://thomascherickal.com/recruited). It turns the 30-Day Execution Checklist into four sprints you can load and edit, and plans a job search one week at a time. There are no streaks, and a missed day resets nothing.

## Features

- Up to three goals a week, each with a "Done when" line, a block estimate and small tasks.
- The four book sprints as templates, plus a Later list.
- A focus timer that stays correct after sleep or reload, with pause, resume and early stop.
- A one-minute daily check-in: what moved, what is in the way, one thing for tomorrow, and your energy.
- A Friday review that starts with the facts, then carries, splits or drops unfinished goals and fills in next week.
- Past weeks with a block bar, and Markdown export for your journal.

## How to use it

Plan your goals, pick one on Today and press Start. Log the block when it ends. Check in daily. On Friday, open Review and answer four questions.

## Privacy and offline use

Everything stays in your browser, in IndexedDB. There is no sign-in, no analytics and no cookies. Export or import your data as JSON from the Data screen. After the first visit the app works offline.

## Themes

Dark, Light, Playful, Professional, Artistic and Techno. Professional is the default.

## Sample data

The Sample Data tab lets you add example goals, focus sessions, check-ins and reviews, all of it or one group at a time, and remove them again.

## Optional AI assistant

Off until you add your own OpenRouter API key. There is no subscription. The key stays in this browser, is never exported, and the app talks only to openrouter.ai once you use it.

## Install

- Chrome or Edge: choose Install app.
- Android: browser menu, then Install app.
- iPhone or iPad: Share, then Add to Home Screen.

## Tech stack

Plain JavaScript modules, no build step, IndexedDB storage and a service worker. Tests use Vitest, jsdom and Playwright.

## Run and test

```bash
npm install
npm start
npm test
```

`npm test` checks file length, runs unit and integration tests with 100% coverage, then browser tests on desktop, phone and tablet sizes. `npm run mutate` plants faults in the rules and checks a test fails for each.

## Licence

MIT, copyright Thomas Cherickal.

The heading fonts in `styles/fonts/` are bundled with the app and keep their own open licences, listed in `styles/fonts/OFL.txt`.
