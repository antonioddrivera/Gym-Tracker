import { api } from '../api'
import type { Exercise, Workout, Set } from '../types'

// exercises
// cached on the device so the exercise picker still works if the connection drops mid-workout
const EXERCISE_CACHE_KEY = 'exerciseCache'

export async function getAllExercises(): Promise<Exercise[]> {
  try {
    const exercises = await api<Exercise[]>('GET', '/exercises')
    localStorage.setItem(EXERCISE_CACHE_KEY, JSON.stringify(exercises))
    return exercises
  } catch (err) {
    const cached = localStorage.getItem(EXERCISE_CACHE_KEY)
    if (cached) return JSON.parse(cached)
    throw err
  }
}

export async function getExercisesBySplit(split: string): Promise<Exercise[]> {
  const all = await getAllExercises()
  return all.filter(e => e.workoutSplit === split)
}

export async function addCustomExercise(exercise: Omit<Exercise, 'id' | 'isCustom'>): Promise<Exercise> {
  const created = await api<Exercise>('POST', '/exercises', exercise)
  getAllExercises().catch(() => {})  // refresh the offline cache to include it
  return created
}

export async function getExercisesByIds(ids: number[]): Promise<Exercise[]> {
  const all = await getAllExercises()
  return all.filter(e => e.id !== undefined && ids.includes(e.id))
}

// workouts
// saves a finished workout together with all of its sets
export async function saveWorkout(workout: Omit<Workout, 'id'>, sets: Omit<Set, 'id'>[]): Promise<Workout> {
  return api<Workout>('POST', '/workouts', { workout, sets })
}

export async function getAllWorkouts(): Promise<Workout[]> {
  return api<Workout[]>('GET', '/workouts')
}

export async function getWorkoutById(id: number): Promise<Workout | undefined> {
  return api<Workout>('GET', `/workouts/${id}`)
}

export async function updateWorkoutLocation(id: number, location: string | null): Promise<Workout> {
  return api<Workout>('PATCH', `/workouts/${id}`, { location })
}

export async function deleteWorkout(id: number): Promise<void> {
  await api('DELETE', `/workouts/${id}`)
}

// sets
export async function getSetsByWorkout(workoutId: number): Promise<Set[]> {
  return api<Set[]>('GET', `/workouts/${workoutId}/sets`)
}

// the most recent finished workout of this split with all of its sets
export async function getLastWorkoutForSplit(
  split: string
): Promise<{ workout: Workout, sets: Set[] } | null> {
  try {
    return await api<{ workout: Workout, sets: Set[] } | null>(
      'GET', `/last-workout?split=${encodeURIComponent(split)}`
    )
  } catch {
    return null  // only shown for comparison, so carry on without it when offline
  }
}

// for each exercise, the most recent workout that included it (of any split) and its sets there,
// plus the same for each machine it was done on (by location, then machine name; '' = no location),
// keyed by exercise id
export type ExerciseSession = { workout: Workout, sets: Set[] }
export type ExerciseHistory = ExerciseSession & { machines: Record<string, Record<string, ExerciseSession>> }

export async function getLastExerciseSessions(): Promise<Record<number, ExerciseHistory>> {
  try {
    return await api<Record<number, ExerciseHistory>>('GET', '/last-exercise-sessions')
  } catch {
    return {}  // only used for suggestions and comparison, so carry on without them when offline
  }
}

// the last session on this machine at this location, or the last session anywhere if this exercise was
// never done on it
export function sessionForMachine(
  history: ExerciseHistory,
  location: string | null | undefined,
  machine: string | null | undefined
): ExerciseSession {
  return (machine && history.machines[location ?? '']?.[machine]) || history
}
