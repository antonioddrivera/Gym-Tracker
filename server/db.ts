import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { seedExercises } from '../src/db/seeds.ts'

export const DB_PATH = process.env.DB_PATH ?? 'data/gym.db'

mkdirSync(dirname(DB_PATH), { recursive: true })

export const db = new DatabaseSync(DB_PATH)

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  -- user_id NULL = built-in exercise shared by everyone; otherwise a user's custom exercise
  CREATE TABLE IF NOT EXISTS exercises (
    id            INTEGER PRIMARY KEY,
    user_id       INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name          TEXT NOT NULL,
    muscle_group  TEXT NOT NULL,
    equipment     TEXT NOT NULL,
    gif_url       TEXT,
    workout_split TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS workouts (
    id            INTEGER PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date          TEXT NOT NULL,
    label         TEXT NOT NULL,
    workout_split TEXT NOT NULL,
    duration      INTEGER NOT NULL,
    total_volume  REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS workouts_user_split ON workouts (user_id, workout_split, date);

  CREATE TABLE IF NOT EXISTS sets (
    id          INTEGER PRIMARY KEY,
    workout_id  INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    set_number  INTEGER NOT NULL,
    reps        INTEGER NOT NULL,
    weight      REAL NOT NULL,
    weight_unit TEXT NOT NULL,
    volume      REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sets_workout ON sets (workout_id);

  -- profile, settings: one JSON document per user
  CREATE TABLE IF NOT EXISTS user_docs (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind    TEXT NOT NULL,
    data    TEXT NOT NULL,
    PRIMARY KEY (user_id, kind)
  );

  -- failed logins per username, for the lockout; cleared by a successful login or a password reset
  CREATE TABLE IF NOT EXISTS login_failures (
    username     TEXT PRIMARY KEY COLLATE NOCASE,
    failures     INTEGER NOT NULL,
    locked_until INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS body_metrics (
    id      INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date    TEXT NOT NULL,
    data    TEXT NOT NULL
  );
`)

// add columns introduced after the first release to databases created before them
const setColumns = db.prepare('PRAGMA table_info(sets)').all().map(c => c.name)
if (!setColumns.includes('machine')) {
  // which machine or cable stack a set was done on, since the same weight can feel different on each
  db.exec('ALTER TABLE sets ADD COLUMN machine TEXT')
}
const workoutColumns = db.prepare('PRAGMA table_info(workouts)').all().map(c => c.name)
if (!workoutColumns.includes('location')) {
  // which gym a workout was done at; a set's machine is identified by its workout's location and its name
  db.exec('ALTER TABLE workouts ADD COLUMN location TEXT')
}

// seed built-in exercises on first run
const { count } = db.prepare('SELECT COUNT(*) AS count FROM exercises WHERE user_id IS NULL').get() as { count: number }
if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO exercises (user_id, name, muscle_group, equipment, gif_url, workout_split)
    VALUES (NULL, ?, ?, ?, ?, ?)
  `)
  db.exec('BEGIN')
  for (const e of seedExercises) {
    insert.run(e.name, e.muscleGroup, e.equipment, e.gifUrl ?? null, e.workoutSplit)
  }
  db.exec('COMMIT')
}

// run fn inside a transaction, rolling back if it throws
export function transaction<T>(fn: () => T): T {
  db.exec('BEGIN')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}
