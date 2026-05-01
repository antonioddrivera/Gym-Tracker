// src/pages/History.tsx
import type { AppView } from '../types'

interface HistoryProps {
  onNavigate: (view: AppView) => void
  workouts: any[]   
}

export default function History({ onNavigate, workouts }: HistoryProps) {
  return (
    <div>
      <h2>Workout History</h2>
      <ul>
        {workouts.map((workout, index) => (
          <li key={index}>{workout.name}</li>
        ))}
      </ul>
    </div>
  )
}