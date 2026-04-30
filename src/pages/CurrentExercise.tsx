import type { AppView } from '../types'

interface CurrentExerciseProps {
  onNavigate: (view: AppView) => void
  onSave: () => void
}

export default function CurrentExercise({ onNavigate, onSave }: CurrentExerciseProps) {

    const handleDone = () => {
        onSave()
        onNavigate('current-workout')    
    }

    const handleCancel = () => {
        onNavigate('current-workout')
    }

  return (
    <div>
      <button onClick={handleCancel}>
        Cancel
      </button>
      <button onClick={handleDone}>
        Save Exercise
      </button>
    </div>
  )
}