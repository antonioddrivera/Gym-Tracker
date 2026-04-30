import { useState } from 'react'
import type { AppView, Workout } from '../types'

interface HomeScreenProps {
  onNavigate: (view: AppView) => void
  onStartWorkout: (workout: Workout) => void
}

const splits = ['Push', 'Pull', 'Legs', 'Upper', 'Lower']

export default function HomeScreen({ onNavigate, onStartWorkout }: HomeScreenProps) {
  const [selectedSplit, setSelectedSplit] = useState('Push')

  const handleStart = () => {
    const newWorkout: Workout = {
      id: Date.now(),             // temporary until you have a db
      date: new Date().toISOString().split('T')[0],  // "2026-04-29"
      label: selectedSplit,       // "Push", "Pull", etc.
      volume: 0,
      exercises: []
    }

    onStartWorkout(newWorkout)
    onNavigate('current-workout')
  }

  return (
    <div>
      <h1>Start Workout</h1>

      {/* Segmented Control */}
      <div className="flex rounded-lg bg-gray-100 p-1">
        {splits.map(split => (
          <button
            key={split}
            onClick={() => setSelectedSplit(split)}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
              selectedSplit === split
                ? 'bg-white shadow text-black'
                : 'text-gray-500'
            }`}
          >
            {split}
          </button>
        ))}
      </div>

      <button onClick={handleStart}>
        Start {selectedSplit} Day
      </button>
    </div>
  )
}