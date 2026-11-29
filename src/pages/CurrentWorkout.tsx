import { useState, useEffect } from 'react'
import type { AppView, Workout, Set, Exercise } from '../types'
import { getExercisesByIds } from '../db/queries'
import ConfirmModal from '../components/ConfirmModal'

interface CurrentWorkoutProps {
  onNavigate: (view: AppView) => void
  workout: Workout | null
  pendingSets: Set[]
  workoutStartTime: number | null
  onCancelWorkout: () => void
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function CurrentWorkout({
  onNavigate,
  workout,
  pendingSets,
  workoutStartTime,
  onCancelWorkout
}: CurrentWorkoutProps) {
  const [elapsed, setElapsed] = useState(0)
  const [showCancel, setShowCancel] = useState(false)
  const [exerciseMap, setExerciseMap] = useState<Record<number, Exercise>>({})

  useEffect(() => {
    if (!workoutStartTime) return
    const timer = setInterval(() => {
      setElapsed(Date.now() - workoutStartTime)
    }, 1000)
    return () => clearInterval(timer)
  }, [workoutStartTime])

  // load exercise names whenever pendingSets changes
  useEffect(() => {
    const exerciseIds = [...new Set(pendingSets.map(s => s.exerciseId))]
    if (exerciseIds.length === 0) return

    const load = async () => {
      const exercises = await getExercisesByIds(exerciseIds)
      const map: Record<number, Exercise> = {}
      exercises.forEach(e => {
        if (e?.id) map[e.id] = e
      })
      setExerciseMap(map)
    }

    load()
  }, [pendingSets])

  const exerciseIds = [...new Set(pendingSets.map(s => s.exerciseId))]
  const setsByExercise = exerciseIds.map(exerciseId => ({
    exerciseId,
    sets: pendingSets.filter(s => s.exerciseId === exerciseId)
  }))

  const totalVolume = pendingSets.reduce((sum, s) => sum + s.volume, 0)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100dvh',
      boxSizing: 'border-box'
    }}>

      {showCancel && (
        <ConfirmModal
          message="Cancel this workout? All progress will be lost."
          confirmLabel="Cancel Workout"
          cancelLabel="Keep Going"
          onConfirm={onCancelWorkout}
          onCancel={() => setShowCancel(false)}
        />
      )}

      {/* Header */}
      <div style={{
        padding: '24px 24px 16px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start'
      }}>
        <div>
          <h1 style={{
            fontSize: '20px',
            fontWeight: '500',
            margin: '0 0 4px',
            color: 'var(--color-text-primary)'
          }}>
            {workout?.label} Day
          </h1>
          <p style={{
            fontSize: '28px',
            fontWeight: '500',
            margin: '0',
            color: 'var(--color-text-primary)',
            fontVariantNumeric: 'tabular-nums'
          }}>
            {formatElapsed(elapsed)}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setShowCancel(true)}
            style={{
              background: 'none',
              border: '0.5px solid var(--color-border-tertiary)',
              borderRadius: '8px',
              padding: '8px 14px',
              fontSize: '14px',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={() => onNavigate('workout-recap')}
            disabled={pendingSets.length === 0}
            style={{
              background: pendingSets.length === 0
                ? 'var(--color-background-secondary)'
                : 'var(--color-text-primary)',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 14px',
              fontSize: '14px',
              fontWeight: '500',
              color: pendingSets.length === 0
                ? 'var(--color-text-tertiary)'
                : 'var(--color-background-primary)',
              cursor: pendingSets.length === 0 ? 'not-allowed' : 'pointer'
            }}
          >
            Finish
          </button>
        </div>
      </div>

      {/* Volume summary */}
      {pendingSets.length > 0 && (
        <div style={{
          margin: '0 24px 16px',
          padding: '12px 16px',
          background: 'var(--color-background-secondary)',
          borderRadius: '10px',
          display: 'flex',
          justifyContent: 'space-between'
        }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            Total Volume
          </span>
          <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
            {totalVolume.toLocaleString()} lbs
          </span>
        </div>
      )}

      {/* Exercise blocks */}
      <div style={{
        flex: 1,
        padding: '0 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        overflowY: 'auto'
      }}>
        {setsByExercise.length === 0 ? (
          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '60px'
          }}>
            <p style={{
              fontSize: '15px',
              color: 'var(--color-text-secondary)',
              textAlign: 'center'
            }}>
              No exercises yet. Tap + Add Exercise to get started.
            </p>
          </div>
        ) : (
          setsByExercise.map(({ exerciseId, sets }) => {
            const exerciseVolume = sets.reduce((sum, s) => sum + s.volume, 0)
            const exercise = exerciseMap[exerciseId]
            return (
              <div
                key={exerciseId}
                onClick={() => onNavigate('active-set')}
                style={{
                  background: 'var(--color-background-secondary)',
                  borderRadius: '12px',
                  padding: '16px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '10px'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{
                      fontSize: '15px',
                      fontWeight: '500',
                      color: 'var(--color-text-primary)'
                    }}>
                      {exercise?.name ?? 'Loading...'}
                    </span>
                    <span style={{
                      fontSize: '12px',
                      color: 'var(--color-text-tertiary)'
                    }}>
                      {exercise?.equipment} — {exercise?.muscleGroup}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '13px',
                    color: 'var(--color-text-secondary)'
                  }}>
                    {exerciseVolume.toLocaleString()} lbs
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {sets.map((set, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: '13px',
                        color: 'var(--color-text-secondary)',
                        background: 'var(--color-background-primary)',
                        borderRadius: '6px',
                        padding: '4px 8px'
                      }}
                    >
                      {set.reps}x{set.weight}
                    </span>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Add exercise button */}
      <div style={{ padding: '16px 24px 32px' }}>
        <button
          onClick={() => onNavigate('exercise-picker')}
          style={{
            width: '100%',
            padding: '14px',
            background: 'var(--color-text-primary)',
            color: 'var(--color-background-primary)',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          + Add Exercise
        </button>
      </div>
    </div>
  )
}