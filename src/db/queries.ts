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

// last set of each exercise from the most recent workout of this split, keyed by exercise id
export async function getLastSetsForSplit(split: string): Promise<Record<number, Set>> {
  try {
    return await api<Record<number, Set>>('GET', `/last-sets?split=${encodeURIComponent(split)}`)
  } catch {
    return {}  // only used for suggestions, so carry on without them when offline
  }
}

export async function getLastSetForExerciseInSplit(
  exerciseId: number,
  split: string
): Promise<Set | null> {
  const lastSets = await getLastSetsForSplit(split)
  return lastSets[exerciseId] ?? null
}
