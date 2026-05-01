import type { AppView } from '../types'

interface CurrentWorkoutSummaryProps {
  onNavigate: (view: AppView) => void
  workout: any
}

export default function CurrentWorkoutSummary({ onNavigate }: CurrentWorkoutSummaryProps) {
  return <div>Current Workout Summary</div>
}