export interface Exercise {
    id?: number
    name: string
    muscleGroup: string
    equipment: string
    gifUrl?: string
    workoutSplit: string
    isCustom: boolean
}

export interface Workout {
  id?: number
  date: string
  label: string
  workoutSplit: string
  duration: number
  totalVolume: number
}

export interface Set {
  id?: number
  workoutId: number
  exerciseId: number
  setNumber: number
  reps: number
  weight: number
  weightUnit: 'lbs' | 'kg'
  volume: number
}

export interface PersonalRecord {
    id: number
    exerciseId: number
    workoutId: number
    reps: number
    weight: number
    date: string
}

export interface WorkoutTemplate {
    id: number
    name: string
    workoutSplit: string // This will be used to categorize templates based on the workout day type (e.g., "Push", "Pull", "Legs", "Full Body")
    exercises: Exercise[]
}

export interface BodyMetrics {
  id: number
  date: string
  weight: number
  weightUnit: 'lbs' | 'kg'
  bodyFatPercentage?: number
  muscleMass?: number
  notes?: string
}

export interface UserProfile {
  id: number
  name: string
  sex: 'male' | 'female' | 'other'
  dateOfBirth: string
  height: number
  heightUnit: 'cm' | 'ft'
  weightUnit: 'lbs' | 'kg'  // preferred unit, no longer stores a single weight value
}


export interface UserSettings {
  weightUnit: 'lbs' | 'kg'
  heightUnit: 'ft' | 'cm'
  theme: 'light' | 'dark' | 'system'
  defaultRestTimer?: number
  restTimerSound: boolean
  restTimerVibration: boolean
  defaultSets: number
  defaultReps: number
  dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY'
}

export type AppView =
  | 'home'
  | 'current-workout'
  | 'exercise-picker'    
  | 'active-set'         
  | 'workout-recap'       
  | 'complete-screen'
  | 'history'
  | 'workout-summary'
  | 'profile'
  | 'weight-checkin'
  | 'body-metrics'
  | 'settings'
// in-progress workout, saved so it survives the browser reloading the page
export interface ActiveSession {
  currentView: AppView
  activeWorkout: Workout
  pendingSets: Set[]
  activeExercise: Exercise | null
  workoutStartTime: number | null
}
