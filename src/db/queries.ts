import { db } from './index'
import { seedExercises } from './seeds'
import type { Exercise, Workout, Set } from '../types'

// seed the db on first run
export async function seedIfEmpty(): Promise<void> {
  const count = await db.exercises.count()
  if (count === 0) {
    await db.exercises.bulkAdd(seedExercises)
  }
}

// exercises
export async function getExercisesBySplit(split: string): Promise<Exercise[]> {
  return db.exercises
    .where('workoutSplit')
    .equals(split)
    .toArray()
}

export async function getAllExercises(): Promise<Exercise[]> {
  return db.exercises.toArray()
}

export async function addCustomExercise(exercise: Omit<Exercise, 'id'>): Promise<number> {
  return db.exercises.add({ ...exercise, isCustom: true })
}

// workouts
export async function saveWorkout(workout: Omit<Workout, 'id'>): Promise<number> {
  return db.workouts.add(workout)
}

export async function getAllWorkouts(): Promise<Workout[]> {
  return db.workouts.orderBy('date').reverse().toArray()
}

export async function getWorkoutById(id: number): Promise<Workout | undefined> {
  return db.workouts.get(id)
}

// sets
export async function saveSets(sets: Omit<Set, 'id'>[]): Promise<void> {
  await db.sets.bulkAdd(sets)
}

export async function getSetsByWorkout(workoutId: number): Promise<Set[]> {
  return db.sets.where('workoutId').equals(workoutId).toArray()
}

export async function getSetsByExercise(exerciseId: number): Promise<Set[]> {
  return db.sets.where('exerciseId').equals(exerciseId).toArray()
}

export async function createWorkout(workout: Omit<Workout, 'id'>): Promise<Workout> {
  const id = await db.workouts.add(workout)
  return { ...workout, id }
}

export async function getLastSetForExerciseInSplit(
  exerciseId: number,
  split: string
): Promise<Set | null> {
  // get all workouts with this split
  const workouts = await db.workouts
    .where('workoutSplit')
    .equals(split)
    .toArray()

  if (workouts.length === 0) return null

  // get the most recent workout id for this split
  const sorted = workouts.sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  const lastWorkoutId = sorted[0].id

  if (!lastWorkoutId) return null

  // get sets from that workout for this exercise
  const sets = await db.sets
    .where('workoutId')
    .equals(lastWorkoutId)
    .filter(s => s.exerciseId === exerciseId)
    .toArray()

  if (sets.length === 0) return null

  return sets[sets.length - 1]
}