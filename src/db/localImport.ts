import { db } from './index'
import { api } from '../api'

// Before the server existed, each device kept its data in IndexedDB (via Dexie) and localStorage.
// This moves that data into the logged-in user's account once. The local copy is left in place as a backup.

const HANDLED_KEY = 'localDataImported'

function readJson(key: string): unknown {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

async function readLocalData() {
  const [exercises, workouts, sets] = await Promise.all([
    db.exercises.toArray(),
    db.workouts.toArray(),
    db.sets.toArray()
  ])
  const bodyMetrics = readJson('bodyMetrics')
  return {
    exercises,
    workouts,
    sets,
    profile: readJson('userProfile'),
    settings: readJson('userSettings'),
    bodyMetrics: Array.isArray(bodyMetrics) ? bodyMetrics : []
  }
}

// returns a short description of what's stored locally, or null if there's nothing to import
export async function findLocalData(): Promise<string | null> {
  if (localStorage.getItem(HANDLED_KEY)) return null
  try {
    const data = await readLocalData()
    // workouts with no sets were never finished, so they don't count
    const finished = new Set(data.sets.map(s => s.workoutId))
    const workoutCount = data.workouts.filter(w => w.id !== undefined && finished.has(w.id)).length

    const parts: string[] = []
    if (workoutCount > 0) parts.push(`${workoutCount} workout${workoutCount === 1 ? '' : 's'}`)
    if (data.bodyMetrics.length > 0) parts.push(`${data.bodyMetrics.length} weigh-in${data.bodyMetrics.length === 1 ? '' : 's'}`)
    if (data.profile) parts.push('your profile')
    if (data.settings) parts.push('your settings')
    return parts.length > 0 ? parts.join(', ') : null
  } catch {
    return null
  }
}

export async function importLocalData(): Promise<{ workouts: number, sets: number, bodyMetrics: number }> {
  const data = await readLocalData()
  const counts = await api<{ workouts: number, sets: number, bodyMetrics: number }>('POST', '/import', data)
  markLocalDataHandled()
  return counts
}

export function markLocalDataHandled() {
  localStorage.setItem(HANDLED_KEY, new Date().toISOString())
}
