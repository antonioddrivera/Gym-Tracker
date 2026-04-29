interface Exercise {
    id: number;
    name: string;
    muscleGroup: string;
    equipment: string;
    gifUrl: string;
    workoutSplit: string; // This will be used to categorize exercises based on the workout day type (e.g., "Push", "Pull", "Legs", "Full Body")
}

interface Set {
    id: number
    exerciseId: number
    workoutId: number
    reps: number
    weight: number
}

interface Workout {
    id: number
    date: string
    label: string // This will be used to label the workout (e.g., "Push Day", "Pull Day", "Leg Day", "Full Body Workout")
}