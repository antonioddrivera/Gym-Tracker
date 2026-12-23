import { useState, useEffect } from 'react'
import type { AppView, Workout, Set, Exercise } from '../types'
import { getSetsByWorkout, getWorkoutById, getExercisesByIds, deleteWorkout, updateWorkoutLocation } from '../db/queries'
import { loadLocations, rememberLocation } from '../utils'
import LocationPicker from '../components/LocationPicker'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import ConfirmModal from '../components/ConfirmModal'

interface WorkoutSummaryProps {
  onNavigate: (view: AppView) => void
  workoutId: number | null
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

const smallButtonStyle = {
  background: 'none',
  border: '1px solid var(--color-border-tertiary)',
  borderRadius: '8px',
  padding: '6px 12px',
  fontSize: '13px',
  color: 'var(--color-text-secondary)',
  cursor: 'pointer'
}

export default function WorkoutSummary({ onNavigate, workoutId }: WorkoutSummaryProps) {
  const [workout, setWorkout] = useState<Workout | null>(null)
  const [sets, setSets] = useState<Set[]>([])
  const [exerciseMap, setExerciseMap] = useState<Record<number, Exercise>>({})
  const [showDelete, setShowDelete] = useState(false)
  const [loading, setLoading] = useState(true)
  // editing the location after the fact, e.g. for workouts logged before locations existed
  const [locationDraft, setLocationDraft] = useState<string | null>(null)  // null = not editing
  const [knownLocations, setKnownLocations] = useState<string[]>([])
  const [locationError, setLocationError] = useState<string | null>(null)

  useEffect(() => {
    if (!workoutId) return
    const load = async () => {
      const w = await getWorkoutById(workoutId)
      if (!w) return
      setWorkout(w)

      const s = await getSetsByWorkout(workoutId)
      setSets(s)

      const exerciseIds = [...new Set(s.map(set => set.exerciseId))]
      const exercises = await getExercisesByIds(exerciseIds)
      const map: Record<number, Exercise> = {}
      exercises.forEach(e => { if (e?.id) map[e.id] = e })
      setExerciseMap(map)
      setLoading(false)
    }
    load()
  }, [workoutId])

  const handleEditLocation = () => {
    setLocationDraft(workout?.location ?? '')
    setLocationError(null)
    loadLocations().then(locations => setKnownLocations(locations.map(l => l.name)))
  }

  const handleSaveLocation = async () => {
    if (!workoutId || locationDraft === null) return
    const location = locationDraft.trim() || null
    try {
      setWorkout(await updateWorkoutLocation(workoutId, location))
      if (location && !knownLocations.includes(location)) {
        rememberLocation(location).catch(() => {})  // only so machines can be added to it later
      }
      setLocationDraft(null)
    } catch (err) {
      setLocationError(err instanceof Error ? err.message : 'Failed to save the location')
    }
  }

  const handleDelete = async () => {
    if (!workoutId) return
    await deleteWorkout(workoutId)
    onNavigate('history')
  }

  const exerciseIds = [...new Set(sets.map(s => s.exerciseId))]
  const totalVolume = sets.reduce((sum, s) => sum + s.volume, 0)

  const byMuscleGroup = exerciseIds.reduce((acc, id) => {
    const exercise = exerciseMap[id]
    const group = exercise?.muscleGroup ?? 'Unknown'
    if (!acc[group]) acc[group] = []
    acc[group].push({ exerciseId: id, sets: sets.filter(s => s.exerciseId === id), exercise })
    return acc
  }, {} as Record<string, { exerciseId: number, sets: Set[], exercise: Exercise | undefined }[]>)

  if (loading) {
    return (
      <Screen>
        <PageHeader title="Workout Summary" onBack={() => onNavigate('history')} />
        <EmptyState message="Loading..." />
      </Screen>
    )
  }

  return (
    <Screen>
      {showDelete && (
        <ConfirmModal
          message="Delete this workout? This cannot be undone."
          confirmLabel="Delete Workout"
          cancelLabel="Keep It"
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
        />
      )}

      <PageHeader
        title={workout?.label ? `${workout.label} Day` : 'Workout Summary'}
        onBack={() => onNavigate('history')}
        rightAction={
          <button
            onClick={() => setShowDelete(true)}
            style={{
              background: 'none',
              border: '0.5px solid #f44336',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '13px',
              color: '#f44336',
              cursor: 'pointer'
            }}
          >
            Delete
          </button>
        }
      />

      {/* Date */}
      {workout?.date && (
        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', margin: 0 }}>
          {new Date(workout.date).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric'
          })}
        </p>
      )}

      {/* Location, editable */}
      {locationDraft === null ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '-8px' }}>
          <span style={{ fontSize: '14px', color: workout?.location ? 'var(--color-text-secondary)' : 'var(--color-text-tertiary)' }}>
            {workout?.location ?? 'No location'}
          </span>
          <button onClick={handleEditLocation} style={smallButtonStyle}>
            {workout?.location ? 'Change' : 'Add location'}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <LocationPicker value={locationDraft} onChange={setLocationDraft} knownLocations={knownLocations} />
          {locationError && <p style={{ fontSize: '13px', color: '#f44336', margin: 0 }}>{locationError}</p>}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button onClick={() => setLocationDraft(null)} style={smallButtonStyle}>Cancel</button>
            <button
              onClick={handleSaveLocation}
              style={{ ...smallButtonStyle, background: 'var(--color-text-primary)', color: 'var(--color-text-on-primary)', border: 'none' }}
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <div style={{
          flex: 1,
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '22px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
            {exerciseIds.length}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>Exercises</p>
        </div>
        <div style={{
          flex: 1,
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '22px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
            {sets.length}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>Sets</p>
        </div>
        <div style={{
          flex: 1,
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '22px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
            {totalVolume >= 1000
              ? `${(totalVolume / 1000).toFixed(1)}k`
              : totalVolume.toLocaleString()
            }
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>lbs</p>
        </div>
        {workout?.duration ? (
          <div style={{
            flex: 1,
            background: 'var(--color-background-secondary)',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center'
          }}>
            <p style={{ fontSize: '22px', fontWeight: '500', margin: '0 0 4px', color: 'var(--color-text-primary)' }}>
              {formatDuration(workout.duration)}
            </p>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', margin: 0 }}>Duration</p>
          </div>
        ) : null}
      </div>

      {/* Muscle group breakdown */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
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
              {exercises.map(({ exerciseId, sets: exSets, exercise }) => {
                const vol = exSets.reduce((sum, s) => sum + s.volume, 0)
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <span style={{ fontSize: '15px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
                          {exercise?.name ?? 'Unknown'}
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                          {exercise?.equipment}
                        </span>
                      </div>
                      <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                        {vol.toLocaleString()} lbs
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {exSets.map((set, i) => (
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
    </Screen>
  )
}