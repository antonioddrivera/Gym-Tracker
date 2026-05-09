import Dexie, { type Table } from 'dexie'
import type { Exercise, Workout, Set } from '../types'

export class GymDatabase extends Dexie {
  exercises!: Table<Exercise>
  workouts!: Table<Workout>
  sets!: Table<Set>

  constructor() {
    super('GymDatabase')

    this.version(1).stores({
      exercises: '++id, name, muscleGroup, equipment, workoutSplit, isCustom',
      workouts: '++id, date, label, workoutSplit',
      sets: '++id, workoutId, exerciseId'
    })
  }
}

export const db = new GymDatabase()