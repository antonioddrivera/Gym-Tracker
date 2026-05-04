exercises {
  id          // auto-incremented
  name        // "Bench Press"
  muscleGroup // "Chest"
  equipment   // "Barbell" | "Dumbbell" | "Bodyweight" | "Cable" | "Machine"
  workoutSplit // "Push" | "Pull" | "Legs" | "Upper" | "Lower" | "Other"
  isCustom    // false for seeded, true for user-created
}

workouts {
  id
  date
  label       // "Push Day"
  workoutSplit
  duration    // in seconds, calculated on finish
  totalVolume // sum of all sets (weight x reps)
}

sets {
  id
  workoutId
  exerciseId
  setNumber   // 1, 2, 3... per exercise per workout
  reps
  weight
  weightUnit  // 'lbs' | 'kg'
  volume      // weight x reps, pre-calculated
}