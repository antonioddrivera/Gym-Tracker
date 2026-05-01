// src/pages/WorkoutSummary.tsx
import type { AppView } from '../types'

interface WorkoutSummaryProps {
  onNavigate: (view: AppView) => void
  workout: any
}

export default function WorkoutSummary({ onNavigate }: WorkoutSummaryProps) {
  return <div>Workout Summary</div>
}