# Gym Tracker

A self-hosted, mobile-first workout tracker. Log sets as you lift, compare against your last session of the same split, and keep your history synced across devices through a small Node server you run yourself.

Built with React 19, TypeScript, Vite and Tailwind CSS on the front end, and a dependency-free Node server backed by the built-in `node:sqlite` module.

## Features

- **Workout logging** – pick a split (Push, Pull, Legs, Upper, Lower), add exercises, and log reps and weight per set. Delete sets or whole exercises mid-workout.
- **Previous-workout comparisons** – each exercise prefills and compares against the last time you did it, on any day; the workout total compares against the last workout of the same split.
- **Rest timer** – counts up from your last logged set.
- **Locations and machines** – pick or type a gym when starting a workout. In Settings, list each gym's machines or cable stacks whose weights feel different; pick one per exercise and suggestions come from your last session on that machine at that gym.
- **Exercise library** – 52 built-in exercises, plus your own custom exercises.
- **History** – browse and review finished workouts.
- **Body metrics** – log weigh-ins with optional notes.
- **Profile and settings** – weight unit (lbs/kg), height unit, date format, and your locations and machines.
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

To open the dev server through a reverse proxy, list its hostnames in a `.env.local` file, which git ignores:

```bash
DEV_ALLOWED_HOSTS=dev.example.com
```

### Scripts

| Script            | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Vite dev server with hot reload               |
| `npm run build`   | Type-check and build the app into `dist/`     |
| `npm run preview` | Preview the production build with Vite        |
| `npm run lint`    | Run ESLint                                    |
| `npm start`       | Start the server (API + built app)            |
| `npm run reset-password -- <user>` | Set a new password for a user (see Resetting a password) |
| `npm run unlock-account -- <user>` | Clear a user's failed logins and lockout |

## Configuration

The server reads these environment variables:

| Variable   | Default       | Description                                  |
| ---------- | ------------- | -------------------------------------------- |
| `PORT`     | `3000`        | Port to listen on                            |
| `HOST`     | `127.0.0.1`   | Interface to bind; use `0.0.0.0` behind a reverse proxy on another host |
| `DB_PATH`  | `data/gym.db` | SQLite database file (created on first run)  |
| `DIST_DIR` | `dist`        | Directory of the built app to serve          |

The database schema is created and the built-in exercises are seeded automatically on first run.

## Self-hosting

Want to run your own copy? These steps set it up on a Linux server (Debian/Ubuntu shown) with systemd. Each instance has its own accounts and data; nothing is shared with anyone else's server.

### 1. Install Node.js 24

Use your distro's package manager, [NodeSource](https://github.com/nodesource/distributions) or [nvm](https://github.com/nvm-sh/nvm). Check it with:

```bash
node --version   # v24.x
```

### 2. Get the code and build the app

```bash
git clone https://github.com/antonioddrivera/Gym-Tracker.git
cd Gym-Tracker
npm ci
npm run build
```

### 3. Test it

```bash
HOST=0.0.0.0 npm start
```

Open `http://<server-ip>:3000` from another device and create an account. Stop it with `Ctrl+C`. The database is created at `data/gym.db`.

### 4. Run it as a service

Copy the template unit file and fill in your own values. Fill them in on the installed copy, not in the repo, so `git pull` never overwrites it:

```bash
sudo cp deploy/gym-tracker.service /etc/systemd/system/gym-tracker.service
sudo nano /etc/systemd/system/gym-tracker.service
```

| Setting            | Set it to                                                    |
| ------------------ | ------------------------------------------------------------ |
| `User`             | The Linux user that runs the server and owns the folder      |
| `WorkingDirectory` | The full path of the cloned `Gym-Tracker` folder              |
| `DB_PATH`          | Where to keep the database, e.g. `<that folder>/data/gym.db`  |
| `ExecStart`        | The output of `which node`, followed by `server/index.ts`    |
| `HOST`             | `0.0.0.0` if a proxy on another machine connects to it; `127.0.0.1` if the proxy runs on the same machine |

Then start it, and have it start on boot:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now gym-tracker
systemctl status gym-tracker          # should say active (running)
journalctl -u gym-tracker -f          # live logs
```

### 5. Put it behind HTTPS

Use a reverse proxy such as Nginx Proxy Manager, Caddy or nginx, and point it at `http://<server-ip>:3000`. Logins send passwords, so don't use the app over plain HTTP outside your own network. When the proxy sends `X-Forwarded-Proto: https`, the session cookie is marked `Secure`.

### 6. Limit who can reach it

Anyone who can open your URL can create an account, and login attempts aren't rate-limited yet. Unless you want a public server, keep it private:

- Reach it only over your home network or a VPN such as Tailscale or WireGuard.
- Or use your proxy's access list to allow only your own networks.
- Firewall port `3000` so only the proxy can reach it directly.

### Updating

```bash
cd Gym-Tracker
git pull
npm ci
npm run build
sudo systemctl restart gym-tracker
```

Your data in `data/` is ignored by git, so pulling never touches it. Don't copy `deploy/gym-tracker.service` over your installed unit file again: the repo copy only has placeholders.

### Resetting a password

There is no self-service reset. After 3 wrong passwords the login screen tells the user to contact you. After 10, that username is locked for 15 minutes, doubling with each further failure (up to a day). To reset a password, run this in the project folder on the server, as the user that owns the database:

```bash
npm run reset-password -- <username>
```

It asks for the new password twice, logs the user out on every device and clears the lockout. The service can keep running.

If the user remembers their password and is only locked out, clear the lockout without changing it:

```bash
npm run unlock-account -- <username>
```

Both commands use the database of the `gym-tracker` service (its `DB_PATH`), and print which file that is. Set `DB_PATH` yourself to use a different one.

For shorter commands, add these to `~/.bashrc` on the server (adjust the folder), then run `source ~/.bashrc`:

```bash
gym-reset()  { (cd ~/Gym-Tracker && npm run -s reset-password -- "$@"); }
gym-unlock() { (cd ~/Gym-Tracker && npm run -s unlock-account -- "$@"); }
```

Then it's `gym-reset <username>` or `gym-unlock <username>`.

### Backups

All data lives in the SQLite database at `DB_PATH`. The database uses WAL mode, so stop the service before you copy it, or copy the `-wal` and `-shm` files next to it as well:

```bash
sudo systemctl stop gym-tracker
cp data/gym.db ~/gym-backup-$(date +%F).db
sudo systemctl start gym-tracker
```

To restore, stop the service, put the backup at `DB_PATH`, delete any `gym.db-wal` and `gym.db-shm` files there, and start it again.

## Project structure

```
server/          Node server
  index.ts         HTTP routes (/api/*) and static file serving
  auth.ts          Password hashing (scrypt), sessions and failed-login lockout
  reset-password.ts  Admin command to reset a user's password
  unlock-account.ts  Admin command to clear a login lockout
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
| GET / PATCH / DELETE | `/api/workouts/:id` | Get / change the location of / delete a workout |
| GET        | `/api/workouts/:id/sets`      | Sets of a workout                             |
| GET        | `/api/last-workout?split=`    | Most recent workout of a split, with its sets |
| GET        | `/api/last-exercise-sessions` | Each exercise's sets from the last workout that included it, overall and per location and machine |
| GET / PUT  | `/api/profile`, `/api/settings` | Read / save profile or settings             |
| GET / POST | `/api/body-metrics`           | List / add weigh-ins                          |
| POST       | `/api/import`                 | One-time import of locally stored data        |
