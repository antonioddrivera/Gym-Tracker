import { useState, useEffect } from 'react'
import type { AppView, Workout, Set, Exercise } from '../types'
import { saveWorkout, getExercisesByIds } from '../db/queries'
import PrimaryButton from '../components/PrimaryButton'

const CONFETTI_COLORS = ['#f44336', '#2196f3', '#4caf50', '#ff9800', '#9c27b0', '#00bcd4']

interface WorkoutRecapProps {
  onNavigate: (view: AppView) => void
  workout: Workout | null
  pendingSets: Set[]
  workoutStartTime: number | null
  onFinish: (savedWorkout: Workout) => void
}

export default function WorkoutRecap({
  onNavigate,
  workout,
  pendingSets,
  workoutStartTime,
  onFinish
  
}: WorkoutRecapProps) {
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [exerciseMap, setExerciseMap] = useState<Record<number, Exercise>>({})

  // the duration shown and saved is fixed when the recap opens, so it matches what the user sees
  const [elapsed] = useState(() => workoutStartTime ? Math.floor((Date.now() - workoutStartTime) / 1000) : 0)

  // confetti pieces are randomised once, so a re-render doesn't move them mid-fall
  const [confetti] = useState(() => Array.from({ length: 60 }, () => ({
    left: Math.random() * 100,
    width: 6 + Math.random() * 8,
    height: 6 + Math.random() * 8,
    round: Math.random() > 0.5,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    duration: 1.5 + Math.random() * 2,
    delay: Math.random() * 0.8
  })))

  const formatDuration = (seconds: number): string => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (h > 0) return `${h}h ${m}m`
    if (m > 0) return `${m}m ${s}s`
    return `${s}s`
  }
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

  if (!workout) return null

  const totalVolume = pendingSets.reduce((sum, s) => sum + s.volume, 0)
  const exerciseIds = [...new Set(pendingSets.map(s => s.exerciseId))]

  const setsByExercise = exerciseIds.map(id => ({
    exerciseId: id,
    sets: pendingSets.filter(s => s.exerciseId === id)
  }))

  // group by muscle group
  const byMuscleGroup = setsByExercise.reduce((acc, { exerciseId, sets }) => {
    const exercise = exerciseMap[exerciseId]
    const group = exercise?.muscleGroup ?? 'Unknown'
    if (!acc[group]) acc[group] = []
    acc[group].push({ exerciseId, sets, exercise })
    return acc
  }, {} as Record<string, { exerciseId: number, sets: Set[], exercise: Exercise | undefined }[]>)

  const handleFinish = async () => {
    if (!workout || saving) return
    setSaving(true)
    setSaveError(null)

    try {
        const duration = elapsed

        // the server assigns real ids and ignores the temporary ones on these objects
        const saved = await saveWorkout({ ...workout, totalVolume, duration }, pendingSets)
        setDone(true)

        setTimeout(() => {
        onFinish(saved)
        }, 2000)

    } catch (err) {
        // the workout is still saved on this device, so the user can retry
        console.error('Failed to save workout', err)
        setSaveError(err instanceof Error ? err.message : 'Failed to save workout')
        setSaving(false)
    }
    }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100dvh',
      padding: '24px',
      boxSizing: 'border-box',
      gap: '24px',
      animation: done ? 'fadeOut 1.5s ease forwards' : undefined
    }}>

      <style>{`
        @keyframes fadeOut {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.02); }
          100% { opacity: 0; transform: scale(0.98); }
        }
        @keyframes confettiFall {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>

      {/* Confetti */}
      {done && (
        <div style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 999,
          overflow: 'hidden'
        }}>
          {confetti.map((piece, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: '-10px',
                left: `${piece.left}%`,
                width: `${piece.width}px`,
                height: `${piece.height}px`,
                borderRadius: piece.round ? '50%' : '2px',
                background: piece.color,
                animation: `confettiFall ${piece.duration}s ease ${piece.delay}s forwards`
              }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <div style={{ textAlign: 'center', paddingTop: '8px' }}>
        <h1 style={{
          fontSize: '22px',
          fontWeight: '500',
          margin: '0 0 4px',
          color: 'var(--color-text-primary)'
        }}>
          {done ? 'Workout Complete! 🎉' : 'Workout Recap'}
        </h1>
        <p style={{
          fontSize: '14px',
          color: 'var(--color-text-secondary)',
          margin: 0
        }}>
          {workout.label} Day
        </p>
      </div>
      
      {/* Summary cards */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <div style={{
          flex: 1,
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '24px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
            {exerciseIds.length}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Exercises
          </p>
        </div>
        <div style={{
          flex: 1,
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '24px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
            {pendingSets.length}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Sets
          </p>
        </div>
        <div style={{
          flex: 1,
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '24px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
            {totalVolume >= 1000
              ? `${(totalVolume / 1000).toFixed(1)}k`
              : totalVolume.toLocaleString()
            }
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>
            lbs volume
          </p>
        </div>
        <div style={{
          flex: 1,
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '24px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
            {formatDuration(elapsed)}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Duration
          </p>
        </div>
      </div>

      {/* Muscle group breakdown */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        overflowY: 'auto'
      }}>
        {Object.entries(byMuscleGroup).map(([muscleGroup, exercises]) => (
          <div key={muscleGroup}>
            <p style={{
              fontSize: '11px',
              color: 'var(--color-text-tertiary)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              margin: '0 0 8px'
            }}>
              {muscleGroup}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {exercises.map(({ exerciseId, sets, exercise }) => {
                const exerciseVolume = sets.reduce((sum, s) => sum + s.volume, 0)
                return (
                  <div
                    key={exerciseId}
                    style={{
                      background: 'var(--color-background-secondary)',
                      borderRadius: '12px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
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
                          {exercise?.equipment}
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
                          {set.reps}x{set.weight}{set.machine && ` · ${set.machine}`}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {saveError && (
          <p style={{ fontSize: '14px', color: '#f44336', margin: 0, textAlign: 'center' }}>
            {saveError} Your workout is kept on this phone — tap Finish again to retry.
          </p>
        )}
        <PrimaryButton
          onClick={handleFinish}
          disabled={saving}
          color={done ? '#4caf50' : undefined}
        >
          {done ? 'Saved ✓' : saving ? 'Saving...' : 'Finish Workout'}
        </PrimaryButton>
        {!done && (
          <button
            onClick={() => onNavigate('current-workout')}
            style={{
              width: '100%',
              padding: '14px',
              background: 'transparent',
              color: 'var(--color-text-secondary)',
              border: '1px solid var(--color-border-tertiary)',
              borderRadius: '12px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Back to Workout
          </button>
        )}
      </div>

    </div>
  )
}