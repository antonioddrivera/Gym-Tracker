import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { join, normalize, extname, resolve } from 'node:path'
import { db, transaction } from './db.ts'
import {
  hashPassword, verifyPassword, createSession, getSessionUserId, deleteSession,
  SESSION_COOKIE, SESSION_MAX_AGE, lockRemaining, recordFailure, clearFailures, FAILURES_BEFORE_HINT
} from './auth.ts'

const PORT = Number(process.env.PORT ?? 3000)
const HOST = process.env.HOST ?? '127.0.0.1'
const DIST_DIR = resolve(process.env.DIST_DIR ?? 'dist')
const MAX_BODY_BYTES = 5 * 1024 * 1024  // large enough for a full data import

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

// ---------- request helpers ----------

function sendJson(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers })
  res.end(JSON.stringify(body))
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'Request too large')
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (typeof body !== 'object' || body === null) throw new Error()
    return body
  } catch {
    throw new HttpError(400, 'Invalid JSON')
  }
}

function getCookie(req: IncomingMessage, name: string): string | null {
  for (const part of (req.headers.cookie ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return decodeURIComponent(rest.join('='))
  }
  return null
}

function sessionCookie(req: IncomingMessage, token: string, maxAge: number): string {
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`
}

function requireUser(req: IncomingMessage): number {
  const token = getCookie(req, SESSION_COOKIE)
  const userId = token ? getSessionUserId(token) : null
  if (!userId) throw new HttpError(401, 'Not logged in')
  return userId
}

const str = (v: unknown, field: string): string => {
  if (typeof v !== 'string') throw new HttpError(400, `${field} must be a string`)
  return v
}
const num = (v: unknown, field: string): number => {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new HttpError(400, `${field} must be a number`)
  return v
}
const obj = (v: unknown, field: string): Record<string, unknown> => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new HttpError(400, `${field} must be an object`)
  return v as Record<string, unknown>
}
const arr = (v: unknown, field: string): unknown[] => {
  if (!Array.isArray(v)) throw new HttpError(400, `${field} must be an array`)
  return v
}

// ---------- row mapping (snake_case DB -> camelCase app types) ----------

const EXERCISE_COLUMNS = `
  id, name, muscle_group AS muscleGroup, equipment, gif_url AS gifUrl,
  workout_split AS workoutSplit, user_id IS NOT NULL AS isCustom
`
const WORKOUT_COLUMNS = `
  id, date, label, workout_split AS workoutSplit, duration, total_volume AS totalVolume, location
`
const SET_COLUMNS = `
  id, workout_id AS workoutId, exercise_id AS exerciseId, set_number AS setNumber,
  reps, weight, weight_unit AS weightUnit, volume, machine
`

function toExercise(row: Record<string, unknown>) {
  return { ...row, gifUrl: row.gifUrl ?? undefined, isCustom: row.isCustom === 1 }
}

// ---------- data access ----------

function visibleExerciseIds(userId: number): Set<number> {
  const rows = db.prepare('SELECT id FROM exercises WHERE user_id IS NULL OR user_id = ?').all(userId)
  return new Set(rows.map(r => r.id as number))
}

function getOwnedWorkout(userId: number, workoutId: number) {
  const row = db.prepare(`SELECT ${WORKOUT_COLUMNS} FROM workouts WHERE id = ? AND user_id = ?`).get(workoutId, userId)
  if (!row) throw new HttpError(404, 'Workout not found')
  return row
}

function insertWorkout(userId: number, w: Record<string, unknown>): number {
  const result = db.prepare(`
    INSERT INTO workouts (user_id, date, label, workout_split, duration, total_volume, location)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    str(w.date, 'workout.date'),
    str(w.label, 'workout.label'),
    str(w.workoutSplit, 'workout.workoutSplit'),
    num(w.duration, 'workout.duration'),
    num(w.totalVolume, 'workout.totalVolume'),
    optionalName(w.location)
  )
  return Number(result.lastInsertRowid)
}

function insertSet(workoutId: number, exerciseId: number, s: Record<string, unknown>) {
  db.prepare(`
    INSERT INTO sets (workout_id, exercise_id, set_number, reps, weight, weight_unit, volume, machine)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    workoutId,
    exerciseId,
    num(s.setNumber, 'set.setNumber'),
    num(s.reps, 'set.reps'),
    num(s.weight, 'set.weight'),
    str(s.weightUnit, 'set.weightUnit'),
    num(s.volume, 'set.volume'),
    optionalName(s.machine)
  )
}

// a workout's location and a set's machine are optional: anything other than a non-empty string is stored as none
function optionalName(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  return value.trim().slice(0, 50)
}

function getDoc(userId: number, kind: string): unknown {
  const row = db.prepare('SELECT data FROM user_docs WHERE user_id = ? AND kind = ?').get(userId, kind)
  return row ? JSON.parse(row.data as string) : null
}

function putDoc(userId: number, kind: string, data: unknown) {
  db.prepare(`
    INSERT INTO user_docs (user_id, kind, data) VALUES (?, ?, ?)
    ON CONFLICT (user_id, kind) DO UPDATE SET data = excluded.data
  `).run(userId, kind, JSON.stringify(data))
}

function insertBodyMetric(userId: number, entry: Record<string, unknown>) {
  const date = str(entry.date, 'date')
  const result = db.prepare('INSERT INTO body_metrics (user_id, date, data) VALUES (?, ?, ?)')
    .run(userId, date, JSON.stringify({ ...entry, id: undefined }))
  return { ...entry, id: Number(result.lastInsertRowid) }
}

// ---------- routes ----------

type Handler = (req: IncomingMessage, res: ServerResponse, params: string[], url: URL) => Promise<void> | void

const routes: [method: string, pattern: RegExp, handler: Handler][] = []
const route = (method: string, pattern: RegExp, handler: Handler) => routes.push([method, pattern, handler])

// auth

route('POST', /^\/api\/auth\/register$/, async (req, res) => {
  const body = await readJson(req)
  const username = str(body.username, 'username').trim()
  const password = str(body.password, 'password')
  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
    throw new HttpError(400, 'Username must be 3-32 letters, numbers, dots, dashes or underscores')
  }
  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters')
  if (db.prepare('SELECT 1 FROM users WHERE username = ?').get(username)) {
    throw new HttpError(409, 'That username is taken')
  }
  const result = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(username, hashPassword(password))
  const userId = Number(result.lastInsertRowid)
  const token = createSession(userId)
  sendJson(res, 201, { id: userId, username }, { 'Set-Cookie': sessionCookie(req, token, SESSION_MAX_AGE) })
})

route('POST', /^\/api\/auth\/login$/, async (req, res) => {
  const body = await readJson(req)
  const username = str(body.username, 'username').trim()
  const password = str(body.password, 'password')

  // too many failures: refuse without checking the password, so guessing can't continue
  const locked = lockRemaining(username)
  if (locked > 0) throw lockedError(locked)

  const user = db.prepare('SELECT id, username, password_hash FROM users WHERE username = ?')
    .get(username) as { id: number, username: string, password_hash: string } | undefined
  if (!user || !verifyPassword(password, user.password_hash)) {
    // counted for unknown usernames too, so the replies don't reveal which accounts exist
    const { failures, lockMs } = recordFailure(username)
    if (lockMs > 0) throw lockedError(lockMs)
    throw new HttpError(401, failures >= FAILURES_BEFORE_HINT
      ? 'Wrong username or password. Forgot your password? Contact the admin to have it reset.'
      : 'Wrong username or password')
  }
  clearFailures(username)
  const token = createSession(user.id)
  sendJson(res, 200, { id: user.id, username: user.username }, { 'Set-Cookie': sessionCookie(req, token, SESSION_MAX_AGE) })
})

function lockedError(ms: number): HttpError {
  const minutes = Math.ceil(ms / 60000)
  const wait = minutes >= 60 ? `${Math.ceil(minutes / 60)} hour${minutes > 60 ? 's' : ''}` : `${minutes} minute${minutes > 1 ? 's' : ''}`
  return new HttpError(429, `Too many failed attempts. Try again in ${wait}, or contact the admin to have your password reset.`)
}

route('POST', /^\/api\/auth\/logout$/, (req, res) => {
  const token = getCookie(req, SESSION_COOKIE)
  if (token) deleteSession(token)
  sendJson(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) })
})

route('GET', /^\/api\/auth\/me$/, (req, res) => {
  const userId = requireUser(req)
  const user = db.prepare('SELECT id, username FROM users WHERE id = ?').get(userId)
  sendJson(res, 200, user)
})

// exercises

route('GET', /^\/api\/exercises$/, (req, res) => {
  const userId = requireUser(req)
  const rows = db.prepare(`
    SELECT ${EXERCISE_COLUMNS} FROM exercises
    WHERE user_id IS NULL OR user_id = ?
    ORDER BY id
  `).all(userId)
  sendJson(res, 200, rows.map(toExercise))
})

route('POST', /^\/api\/exercises$/, async (req, res) => {
  const userId = requireUser(req)
  const body = await readJson(req)
  const name = str(body.name, 'name').trim()
  const muscleGroup = str(body.muscleGroup, 'muscleGroup').trim()
  const equipment = str(body.equipment, 'equipment').trim()
  const workoutSplit = str(body.workoutSplit, 'workoutSplit').trim()
  if (!name || !muscleGroup || !equipment || !workoutSplit) {
    throw new HttpError(400, 'Name, muscle group, equipment and split are required')
  }
  const duplicate = db.prepare(`
    SELECT 1 FROM exercises WHERE (user_id IS NULL OR user_id = ?) AND name = ? COLLATE NOCASE
  `).get(userId, name)
  if (duplicate) throw new HttpError(409, `"${name}" already exists`)

  const result = db.prepare(`
    INSERT INTO exercises (user_id, name, muscle_group, equipment, gif_url, workout_split)
    VALUES (?, ?, ?, ?, NULL, ?)
  `).run(userId, name, muscleGroup, equipment, workoutSplit)
  const row = db.prepare(`SELECT ${EXERCISE_COLUMNS} FROM exercises WHERE id = ?`).get(Number(result.lastInsertRowid))
  sendJson(res, 201, toExercise(row!))
})

// workouts

route('GET', /^\/api\/workouts$/, (req, res) => {
  const userId = requireUser(req)
  const rows = db.prepare(`
    SELECT ${WORKOUT_COLUMNS} FROM workouts WHERE user_id = ? ORDER BY date DESC, id DESC
  `).all(userId)
  sendJson(res, 200, rows)
})

// saves a finished workout and all of its sets in one go
route('POST', /^\/api\/workouts$/, async (req, res) => {
  const userId = requireUser(req)
  const body = await readJson(req)
  const workout = obj(body.workout, 'workout')
  const sets = arr(body.sets, 'sets').map((s, i) => obj(s, `sets[${i}]`))
  const allowed = visibleExerciseIds(userId)

  const workoutId = transaction(() => {
    const id = insertWorkout(userId, workout)
    for (const s of sets) {
      const exerciseId = num(s.exerciseId, 'set.exerciseId')
      if (!allowed.has(exerciseId)) throw new HttpError(400, `Unknown exercise ${exerciseId}`)
      insertSet(id, exerciseId, s)
    }
    return id
  })
  sendJson(res, 201, getOwnedWorkout(userId, workoutId))
})

route('GET', /^\/api\/workouts\/(\d+)$/, (req, res, [id]) => {
  const userId = requireUser(req)
  sendJson(res, 200, getOwnedWorkout(userId, Number(id)))
})

route('GET', /^\/api\/workouts\/(\d+)\/sets$/, (req, res, [id]) => {
  const userId = requireUser(req)
  getOwnedWorkout(userId, Number(id))
  const rows = db.prepare(`SELECT ${SET_COLUMNS} FROM sets WHERE workout_id = ? ORDER BY id`).all(Number(id))
  sendJson(res, 200, rows)
})

// change details of a finished workout; only its location for now
route('PATCH', /^\/api\/workouts\/(\d+)$/, async (req, res, [id]) => {
  const userId = requireUser(req)
  getOwnedWorkout(userId, Number(id))
  const body = await readJson(req)
  db.prepare('UPDATE workouts SET location = ? WHERE id = ?').run(optionalName(body.location), Number(id))
  sendJson(res, 200, getOwnedWorkout(userId, Number(id)))
})

route('DELETE', /^\/api\/workouts\/(\d+)$/, (req, res, [id]) => {
  const userId = requireUser(req)
  getOwnedWorkout(userId, Number(id))
  db.prepare('DELETE FROM workouts WHERE id = ?').run(Number(id))  // sets cascade
  sendJson(res, 200, { ok: true })
})

// the most recent finished workout of a split with all of its sets, or null if there is none
route('GET', /^\/api\/last-workout$/, (req, res, _params, url) => {
  const userId = requireUser(req)
  const split = url.searchParams.get('split') ?? ''
  const workout = db.prepare(`
    SELECT ${WORKOUT_COLUMNS} FROM workouts WHERE user_id = ? AND workout_split = ?
    ORDER BY date DESC, id DESC LIMIT 1
  `).get(userId, split)
  if (!workout) {
    sendJson(res, 200, null)
    return
  }
  const sets = db.prepare(`SELECT ${SET_COLUMNS} FROM sets WHERE workout_id = ? ORDER BY set_number, id`).all(workout.id as number)
  sendJson(res, 200, { workout, sets })
})

// for each exercise, the most recent finished workout that included it (of any split) and its sets
// there, plus the same for each machine it was done on (by location, then machine name; '' = no location),
// keyed by exercise id
route('GET', /^\/api\/last-exercise-sessions$/, (req, res) => {
  const userId = requireUser(req)
  const latest = db.prepare(`
    SELECT exerciseId, workoutId FROM (
      SELECT s.exercise_id AS exerciseId, w.id AS workoutId,
        ROW_NUMBER() OVER (PARTITION BY s.exercise_id ORDER BY w.date DESC, w.id DESC) AS rank
      FROM sets s JOIN workouts w ON w.id = s.workout_id
      WHERE w.user_id = ?
      GROUP BY s.exercise_id, w.id
    ) WHERE rank = 1
  `).all(userId)
  const latestByMachine = db.prepare(`
    SELECT exerciseId, location, machine, workoutId FROM (
      SELECT s.exercise_id AS exerciseId, COALESCE(w.location, '') AS location, s.machine AS machine,
        w.id AS workoutId,
        ROW_NUMBER() OVER (
          PARTITION BY s.exercise_id, COALESCE(w.location, ''), s.machine ORDER BY w.date DESC, w.id DESC
        ) AS rank
      FROM sets s JOIN workouts w ON w.id = s.workout_id
      WHERE w.user_id = ? AND s.machine IS NOT NULL
      GROUP BY s.exercise_id, COALESCE(w.location, ''), s.machine, w.id
    ) WHERE rank = 1
  `).all(userId)

  const getWorkout = db.prepare(`SELECT ${WORKOUT_COLUMNS} FROM workouts WHERE id = ?`)
  const getSets = db.prepare(`
    SELECT ${SET_COLUMNS} FROM sets WHERE workout_id = ? AND exercise_id = ? ORDER BY set_number, id
  `)
  const getMachineSets = db.prepare(`
    SELECT ${SET_COLUMNS} FROM sets WHERE workout_id = ? AND exercise_id = ? AND machine = ?
    ORDER BY set_number, id
  `)

  const result: Record<number, { workout: unknown, sets: unknown[], machines: Record<string, Record<string, unknown>> }> = {}
  for (const { exerciseId, workoutId } of latest) {
    result[exerciseId as number] = {
      workout: getWorkout.get(workoutId as number),
      sets: getSets.all(workoutId as number, exerciseId as number),
      machines: {}
    }
  }
  for (const { exerciseId, location, machine, workoutId } of latestByMachine) {
    const byLocation = result[exerciseId as number].machines
    byLocation[location as string] ??= {}
    byLocation[location as string][machine as string] = {
      workout: getWorkout.get(workoutId as number),
      sets: getMachineSets.all(workoutId as number, exerciseId as number, machine as string)
    }
  }
  sendJson(res, 200, result)
})

// profile + settings

for (const kind of ['profile', 'settings']) {
  route('GET', new RegExp(`^/api/${kind}$`), (req, res) => {
    sendJson(res, 200, getDoc(requireUser(req), kind))
  })
  route('PUT', new RegExp(`^/api/${kind}$`), async (req, res) => {
    const userId = requireUser(req)
    const data = obj(await readJson(req), kind)
    putDoc(userId, kind, data)
    sendJson(res, 200, data)
  })
}

// body metrics

route('GET', /^\/api\/body-metrics$/, (req, res) => {
  const userId = requireUser(req)
  const rows = db.prepare('SELECT id, data FROM body_metrics WHERE user_id = ? ORDER BY date DESC, id DESC').all(userId)
  sendJson(res, 200, rows.map(r => ({ ...JSON.parse(r.data as string), id: r.id })))
})

route('POST', /^\/api\/body-metrics$/, async (req, res) => {
  const userId = requireUser(req)
  const entry = obj(await readJson(req), 'entry')
  sendJson(res, 201, insertBodyMetric(userId, entry))
})

// one-time import of data a device stored locally before the server existed
route('POST', /^\/api\/import$/, async (req, res) => {
  const userId = requireUser(req)
  const body = await readJson(req)
  const exercises = arr(body.exercises ?? [], 'exercises').map((e, i) => obj(e, `exercises[${i}]`))
  const workouts = arr(body.workouts ?? [], 'workouts').map((w, i) => obj(w, `workouts[${i}]`))
  const sets = arr(body.sets ?? [], 'sets').map((s, i) => obj(s, `sets[${i}]`))
  const bodyMetrics = arr(body.bodyMetrics ?? [], 'bodyMetrics').map((b, i) => obj(b, `bodyMetrics[${i}]`))

  const counts = transaction(() => {
    // local exercise ids don't match server ids, so match exercises by name
    const byName = new Map<string, number>()
    const visible = db.prepare('SELECT id, name FROM exercises WHERE user_id IS NULL OR user_id = ?').all(userId)
    for (const row of visible) byName.set((row.name as string).toLowerCase(), row.id as number)

    const exerciseIdMap = new Map<number, number>()
    for (const e of exercises) {
      const name = str(e.name, 'exercise.name')
      let serverId = byName.get(name.toLowerCase())
      if (serverId === undefined) {
        const result = db.prepare(`
          INSERT INTO exercises (user_id, name, muscle_group, equipment, gif_url, workout_split)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(
          userId, name,
          str(e.muscleGroup, 'exercise.muscleGroup'),
          str(e.equipment, 'exercise.equipment'),
          typeof e.gifUrl === 'string' ? e.gifUrl : null,
          str(e.workoutSplit, 'exercise.workoutSplit')
        )
        serverId = Number(result.lastInsertRowid)
        byName.set(name.toLowerCase(), serverId)
      }
      exerciseIdMap.set(num(e.id, 'exercise.id'), serverId)
    }

    // skip workouts with no sets: those are sessions that were lost before being finished
    const setsByWorkout = new Map<number, Record<string, unknown>[]>()
    for (const s of sets) {
      const wid = num(s.workoutId, 'set.workoutId')
      if (!setsByWorkout.has(wid)) setsByWorkout.set(wid, [])
      setsByWorkout.get(wid)!.push(s)
    }

    let workoutCount = 0
    let setCount = 0
    for (const w of workouts) {
      const workoutSets = setsByWorkout.get(num(w.id, 'workout.id'))
      if (!workoutSets?.length) continue
      const workoutId = insertWorkout(userId, w)
      workoutCount++
      for (const s of workoutSets) {
        const exerciseId = exerciseIdMap.get(num(s.exerciseId, 'set.exerciseId'))
        if (exerciseId === undefined) continue
        insertSet(workoutId, exerciseId, s)
        setCount++
      }
    }

    // don't overwrite a profile or settings already saved from another device
    if (body.profile && getDoc(userId, 'profile') === null) putDoc(userId, 'profile', obj(body.profile, 'profile'))
    if (body.settings && getDoc(userId, 'settings') === null) putDoc(userId, 'settings', obj(body.settings, 'settings'))

    for (const entry of bodyMetrics) insertBodyMetric(userId, entry)

    return { workouts: workoutCount, sets: setCount, bodyMetrics: bodyMetrics.length }
  })
  sendJson(res, 200, counts)
})

// ---------- static files (the built app) ----------

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json'
}

async function serveStatic(res: ServerResponse, pathname: string) {
  let filePath = normalize(join(DIST_DIR, decodeURIComponent(pathname)))
  if (!filePath.startsWith(DIST_DIR)) throw new HttpError(404, 'Not found')

  const info = await stat(filePath).catch(() => null)
  if (!info || info.isDirectory()) filePath = join(DIST_DIR, 'index.html')  // single-page app fallback

  const content = await readFile(filePath).catch(() => null)
  if (!content) throw new HttpError(404, 'App not built: run npm run build')

  // hashed asset files never change; index.html must always be re-checked
  const cache = filePath.includes(`${DIST_DIR}/assets/`) ? 'public, max-age=31536000, immutable' : 'no-cache'
  res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] ?? 'application/octet-stream', 'Cache-Control': cache })
  res.end(content)
}

// ---------- server ----------

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  try {
    if (url.pathname.startsWith('/api/')) {
      for (const [method, pattern, handler] of routes) {
        const match = url.pathname.match(pattern)
        if (match && req.method === method) {
          await handler(req, res, match.slice(1), url)
          return
        }
      }
      throw new HttpError(404, 'Not found')
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed')
    await serveStatic(res, url.pathname)
  } catch (err) {
    if (err instanceof HttpError) {
      sendJson(res, err.status, { error: err.message })
    } else {
      console.error(err)
      sendJson(res, 500, { error: 'Server error' })
    }
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Gym Tracker listening on http://${HOST}:${PORT}`)
})
