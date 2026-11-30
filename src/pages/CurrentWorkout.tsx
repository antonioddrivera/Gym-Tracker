import { useState, useEffect } from 'react'
import type { AppView, Workout, Set, Exercise } from '../types'
import { getExercisesByIds, getLastWorkoutForSplit } from '../db/queries'
import { formatWorkoutDate } from '../utils'
import ConfirmModal from '../components/ConfirmModal'
import { Trash2 } from 'lucide-react'

interface CurrentWorkoutProps {
  onNavigate: (view: AppView) => void
  workout: Workout | null
  pendingSets: Set[]
  workoutStartTime: number | null
  onCancelWorkout: () => void
  onOpenExercise: (exercise: Exercise) => void
  onDeleteExercise: (exerciseId: number) => void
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

// change vs the previous workout, e.g. "+150" or "−200"; green when up, red when down
function VolumeChange({ current, previous }: { current: number, previous: number }) {
  const diff = current - previous
  return (
    <span style={{
      fontSize: '12px',
      fontWeight: '500',
      color: diff > 0 ? '#4caf50' : diff < 0 ? '#f44336' : 'var(--color-text-tertiary)'
    }}>
      {diff > 0 ? '+' : diff < 0 ? '−' : '±'}{Math.abs(diff).toLocaleString()}
    </span>
  )
}

export default function CurrentWorkout({
  onNavigate,
  workout,
  pendingSets,
  workoutStartTime,
  onCancelWorkout,
  onOpenExercise,
  onDeleteExercise
}: CurrentWorkoutProps) {
  const [elapsed, setElapsed] = useState(0)
  const [showCancel, setShowCancel] = useState(false)
  const [exerciseToDelete, setExerciseToDelete] = useState<number | null>(null)
  const [exerciseMap, setExerciseMap] = useState<Record<number, Exercise>>({})
  const [previous, setPrevious] = useState<{ workout: Workout, sets: Set[] } | null>(null)

  // most recent finished workout of this split, to compare against
  useEffect(() => {
    if (!workout) return
    getLastWorkoutForSplit(workout.workoutSplit).then(setPrevious)
  }, [workout])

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

  const previousVolumeByExercise: Record<number, number> = {}
  for (const s of previous?.sets ?? []) {
    previousVolumeByExercise[s.exerciseId] = (previousVolumeByExercise[s.exerciseId] ?? 0) + s.volume
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100dvh',     // fixed to the screen: only the exercise list scrolls
      overflow: 'hidden',
      boxSizing: 'border-box'
    }}>

      {exerciseToDelete !== null && (
        <ConfirmModal
          message={`Remove ${exerciseMap[exerciseToDelete]?.name ?? 'this exercise'} and all its sets from this workout?`}
          confirmLabel="Remove"
          cancelLabel="Keep"
          onConfirm={() => {
            onDeleteExercise(exerciseToDelete)
            setExerciseToDelete(null)
          }}
          onCancel={() => setExerciseToDelete(null)}
        />
      )}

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
              border: '1px solid var(--color-border-tertiary)',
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
                : 'var(--color-text-on-primary)',
              cursor: pendingSets.length === 0 ? 'not-allowed' : 'pointer'
            }}
          >
            Finish
          </button>
        </div>
      </div>

      {/* Volume summary */}
      {(pendingSets.length > 0 || previous) && (
        <div style={{
          margin: '0 24px 16px',
          padding: '12px 16px',
          background: 'var(--color-background-secondary)',
          borderRadius: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
              Total Volume
            </span>
            <span style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
              {previous && pendingSets.length > 0 && (
                <VolumeChange current={totalVolume} previous={previous.workout.totalVolume} />
              )}
              <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
                {totalVolume.toLocaleString()} lbs
              </span>
            </span>
          </div>
          {previous && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                Last {previous.workout.workoutSplit} day · {formatWorkoutDate(previous.workout.date)}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                {previous.workout.totalVolume.toLocaleString()} lbs
              </span>
            </div>
          )}
        </div>
      )}

      {/* Exercise blocks */}
      <div style={{
        flex: 1,
        minHeight: 0,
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
                onClick={() => exercise && onOpenExercise(exercise)}
                style={{
                  flexShrink: 0,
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
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                      <span style={{
                        fontSize: '13px',
                        color: 'var(--color-text-secondary)'
                      }}>
                        {exerciseVolume.toLocaleString()} lbs
                      </span>
                      {previous && (
                        previousVolumeByExercise[exerciseId] !== undefined ? (
                          <span style={{ display: 'flex', gap: '6px', alignItems: 'baseline' }}>
                            <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                              last {previousVolumeByExercise[exerciseId].toLocaleString()}
                            </span>
                            <VolumeChange current={exerciseVolume} previous={previousVolumeByExercise[exerciseId]} />
                          </span>
                        ) : (
                          <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                            not done last time
                          </span>
                        )
                      )}
                    </div>
                    <button
                      aria-label={`Remove ${exercise?.name ?? 'exercise'}`}
                      onClick={e => {
                        e.stopPropagation()  // don't also open the exercise
                        setExerciseToDelete(exerciseId)
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '2px',
                        marginRight: '-4px',
                        cursor: 'pointer',
                        color: 'var(--color-text-tertiary)',
                        display: 'flex'
                      }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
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
            color: 'var(--color-text-on-primary)',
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