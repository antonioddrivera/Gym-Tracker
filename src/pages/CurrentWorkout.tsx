import type { AppView } from '../types'

interface CurrentWorkoutProps {
  onNavigate: (view: AppView) => void
  workout: any
}

export default function CurrentWorkout({ onNavigate }: CurrentWorkoutProps) {
  return <div>Current Workout</div>
}