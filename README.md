# Gym Tracker

A self-hosted, mobile-first workout tracker. Log sets as you lift, compare against your last session of the same split, and keep your history synced across devices through a small Node server you run yourself.

Built with React 19, TypeScript, Vite and Tailwind CSS on the front end, and a dependency-free Node server backed by the built-in `node:sqlite` module.

## Features

- **Workout logging** – pick a split (Push, Pull, Legs, Upper, Lower), add exercises, and log reps and weight per set. Delete sets or whole exercises mid-workout.
- **Previous-workout comparisons** – the home screen, set screen and current workout show the last workout of the same split, with per-exercise and total volume.
- **Exercise library** – 52 built-in exercises, plus your own custom exercises.
- **History** – browse and review finished workouts.
- **Body metrics** – log weigh-ins with optional notes.
- **Profile and settings** – weight unit (lbs/kg), height unit, rest timer, default sets/reps, date format and more.
- **Accounts and sync** – username/password logins; data is stored per user on the server.
- **Safe against lost sets** – an in-progress workout stays on the device (and in `localStorage`, so it survives a page reload or locked phone) and is uploaded in one request when you tap Finish.
- **Local data import** – a one-time prompt moves data a device stored before the server existed into your account.

## Requirements

- Node.js 24 (the server runs TypeScript directly and uses `node:sqlite`)
- npm

## Getting started

```bash
npm install
npm run build   # type-check and build the app into dist/
npm start       # start the server on http://127.0.0.1:3000
```

Open the app, create an account, and start a workout.

### Development

Run the API server and the Vite dev server side by side:

```bash
npm start       # API on port 3000
npm run dev     # Vite with hot reload; proxies /api to localhost:3000
```

The dev server listens on all interfaces, so it can be opened from a phone on the same network. Set `server.host` in `vite.config.ts` to `localhost` to keep it local.

### Scripts

| Script            | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Vite dev server with hot reload               |
| `npm run build`   | Type-check and build the app into `dist/`     |
| `npm run preview` | Preview the production build with Vite        |
| `npm run lint`    | Run ESLint                                    |
| `npm start`       | Start the server (API + built app)            |

## Configuration

The server reads these environment variables:

| Variable   | Default       | Description                                  |
| ---------- | ------------- | -------------------------------------------- |
| `PORT`     | `3000`        | Port to listen on                            |
| `HOST`     | `127.0.0.1`   | Interface to bind; use `0.0.0.0` behind a reverse proxy on another host |
| `DB_PATH`  | `data/gym.db` | SQLite database file (created on first run)  |
| `DIST_DIR` | `dist`        | Directory of the built app to serve          |

The database schema is created and the built-in exercises are seeded automatically on first run.

## Deployment

`deploy/gym-tracker.service` is a systemd unit for running the server permanently. Edit `User`, `WorkingDirectory`, `DB_PATH` and the Node path in `ExecStart` to match your machine, then:

```bash
npm run build
sudo cp deploy/gym-tracker.service /etc/systemd/system/
sudo systemctl enable --now gym-tracker
```

Put it behind a reverse proxy (for example Nginx Proxy Manager) with HTTPS. When the proxy sends `X-Forwarded-Proto: https`, the session cookie is marked `Secure`.

To back up your data, copy the SQLite database file at `DB_PATH`.

## Project structure

```
server/          Node server
  index.ts         HTTP routes (/api/*) and static file serving
  auth.ts          Password hashing (scrypt) and sessions
  db.ts            SQLite schema, seeding and transactions
src/
  pages/           App screens (home, workout, set, history, profile, settings, ...)
  components/      Shared UI components
  db/              Server queries, exercise seeds, legacy IndexedDB (Dexie) import
  api.ts           Fetch wrapper for the server API
  types/           Shared TypeScript types
deploy/          systemd unit
```

## API overview

All routes except register and login require the `gym_session` cookie.

| Method     | Route                         | Description                                   |
| ---------- | ----------------------------- | --------------------------------------------- |
| POST       | `/api/auth/register`          | Create an account and log in                  |
| POST       | `/api/auth/login`             | Log in                                        |
| POST       | `/api/auth/logout`            | Log out                                       |
| GET        | `/api/auth/me`                | Current user                                  |
| GET / POST | `/api/exercises`              | List exercises / create a custom exercise     |
| GET / POST | `/api/workouts`               | List workouts / save a finished workout and its sets |
| GET / DELETE | `/api/workouts/:id`         | Get / delete a workout                        |
| GET        | `/api/workouts/:id/sets`      | Sets of a workout                             |
| GET        | `/api/last-workout?split=`    | Most recent workout of a split, with its sets |
| GET        | `/api/last-sets?split=`       | Last set of each exercise from that workout   |
| GET / PUT  | `/api/profile`, `/api/settings` | Read / save profile or settings             |
| GET / POST | `/api/body-metrics`           | List / add weigh-ins                          |
| POST       | `/api/import`                 | One-time import of locally stored data        |
