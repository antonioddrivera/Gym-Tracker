import type { Exercise } from '../types'

export const seedExercises: Omit<Exercise, 'id'>[] = [
  // Push — Chest
  { name: 'Barbell Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Dumbbell Bench Press', muscleGroup: 'Chest', equipment: 'Dumbbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Incline Barbell Press', muscleGroup: 'Chest', equipment: 'Barbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Incline Dumbbell Press', muscleGroup: 'Chest', equipment: 'Dumbbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Cable Fly', muscleGroup: 'Chest', equipment: 'Cable', workoutSplit: 'Push', isCustom: false },
  { name: 'Dumbbell Fly', muscleGroup: 'Chest', equipment: 'Dumbbell', workoutSplit: 'Push', isCustom: false },

  // Push — Shoulders
  { name: 'Overhead Barbell Press', muscleGroup: 'Shoulders', equipment: 'Barbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Dumbbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Dumbbell Lateral Raise', muscleGroup: 'Shoulders', equipment: 'Dumbbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Cable Lateral Raise', muscleGroup: 'Shoulders', equipment: 'Cable', workoutSplit: 'Push', isCustom: false },
  { name: 'Dumbbell Front Raise', muscleGroup: 'Shoulders', equipment: 'Dumbbell', workoutSplit: 'Push', isCustom: false },

  // Push — Triceps
  { name: 'Tricep Rope Pushdown', muscleGroup: 'Triceps', equipment: 'Cable', workoutSplit: 'Push', isCustom: false },
  { name: 'Skull Crushers', muscleGroup: 'Triceps', equipment: 'Barbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Overhead Tricep Extension', muscleGroup: 'Triceps', equipment: 'Dumbbell', workoutSplit: 'Push', isCustom: false },
  { name: 'Close Grip Bench Press', muscleGroup: 'Triceps', equipment: 'Barbell', workoutSplit: 'Push', isCustom: false },

  // Pull — Back
  { name: 'Barbell Row', muscleGroup: 'Back', equipment: 'Barbell', workoutSplit: 'Pull', isCustom: false },
  { name: 'Dumbbell Row', muscleGroup: 'Back', equipment: 'Dumbbell', workoutSplit: 'Pull', isCustom: false },
  { name: 'Pull Up', muscleGroup: 'Back', equipment: 'Bodyweight', workoutSplit: 'Pull', isCustom: false },
  { name: 'Lat Pulldown', muscleGroup: 'Back', equipment: 'Cable', workoutSplit: 'Pull', isCustom: false },
  { name: 'Cable Row', muscleGroup: 'Back', equipment: 'Cable', workoutSplit: 'Pull', isCustom: false },
  { name: 'Deadlift', muscleGroup: 'Back', equipment: 'Barbell', workoutSplit: 'Pull', isCustom: false },
  { name: 'Face Pull', muscleGroup: 'Back', equipment: 'Cable', workoutSplit: 'Pull', isCustom: false },

  // Pull — Biceps
  { name: 'Barbell Curl', muscleGroup: 'Biceps', equipment: 'Barbell', workoutSplit: 'Pull', isCustom: false },
  { name: 'Dumbbell Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', workoutSplit: 'Pull', isCustom: false },
  { name: 'Hammer Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', workoutSplit: 'Pull', isCustom: false },
  { name: 'Incline Dumbbell Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', workoutSplit: 'Pull', isCustom: false },
  { name: 'Cable Curl', muscleGroup: 'Biceps', equipment: 'Cable', workoutSplit: 'Pull', isCustom: false },

  // Legs
  { name: 'Barbell Squat', muscleGroup: 'Quads', equipment: 'Barbell', workoutSplit: 'Legs', isCustom: false },
  { name: 'Leg Press', muscleGroup: 'Quads', equipment: 'Machine', workoutSplit: 'Legs', isCustom: false },
  { name: 'Hack Squat', muscleGroup: 'Quads', equipment: 'Machine', workoutSplit: 'Legs', isCustom: false },
  { name: 'Leg Extension', muscleGroup: 'Quads', equipment: 'Machine', workoutSplit: 'Legs', isCustom: false },
  { name: 'Romanian Deadlift', muscleGroup: 'Hamstrings', equipment: 'Barbell', workoutSplit: 'Legs', isCustom: false },
  { name: 'Leg Curl', muscleGroup: 'Hamstrings', equipment: 'Machine', workoutSplit: 'Legs', isCustom: false },
  { name: 'Dumbbell Lunge', muscleGroup: 'Quads', equipment: 'Dumbbell', workoutSplit: 'Legs', isCustom: false },
  { name: 'Calf Raise', muscleGroup: 'Calves', equipment: 'Machine', workoutSplit: 'Legs', isCustom: false },
  { name: 'Bulgarian Split Squat', muscleGroup: 'Quads', equipment: 'Dumbbell', workoutSplit: 'Legs', isCustom: false },

  // Upper — mix of push/pull upper body
  { name: 'Barbell Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', workoutSplit: 'Upper', isCustom: false },
  { name: 'Overhead Barbell Press', muscleGroup: 'Shoulders', equipment: 'Barbell', workoutSplit: 'Upper', isCustom: false },
  { name: 'Barbell Row', muscleGroup: 'Back', equipment: 'Barbell', workoutSplit: 'Upper', isCustom: false },
  { name: 'Pull Up', muscleGroup: 'Back', equipment: 'Bodyweight', workoutSplit: 'Upper', isCustom: false },
  { name: 'Dumbbell Bench Press', muscleGroup: 'Chest', equipment: 'Dumbbell', workoutSplit: 'Upper', isCustom: false },
  { name: 'Dumbbell Row', muscleGroup: 'Back', equipment: 'Dumbbell', workoutSplit: 'Upper', isCustom: false },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Dumbbell', workoutSplit: 'Upper', isCustom: false },
  { name: 'Barbell Curl', muscleGroup: 'Biceps', equipment: 'Barbell', workoutSplit: 'Upper', isCustom: false },
  { name: 'Tricep Rope Pushdown', muscleGroup: 'Triceps', equipment: 'Cable', workoutSplit: 'Upper', isCustom: false },

  // Lower — mix of leg exercises
  { name: 'Barbell Squat', muscleGroup: 'Quads', equipment: 'Barbell', workoutSplit: 'Lower', isCustom: false },
  { name: 'Romanian Deadlift', muscleGroup: 'Hamstrings', equipment: 'Barbell', workoutSplit: 'Lower', isCustom: false },
  { name: 'Leg Press', muscleGroup: 'Quads', equipment: 'Machine', workoutSplit: 'Lower', isCustom: false },
  { name: 'Leg Curl', muscleGroup: 'Hamstrings', equipment: 'Machine', workoutSplit: 'Lower', isCustom: false },
  { name: 'Leg Extension', muscleGroup: 'Quads', equipment: 'Machine', workoutSplit: 'Lower', isCustom: false },
  { name: 'Calf Raise', muscleGroup: 'Calves', equipment: 'Machine', workoutSplit: 'Lower', isCustom: false },
  { name: 'Dumbbell Lunge', muscleGroup: 'Quads', equipment: 'Dumbbell', workoutSplit: 'Lower', isCustom: false },
]