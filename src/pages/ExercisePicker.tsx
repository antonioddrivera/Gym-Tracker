import { useState, useEffect } from 'react'
import type { AppView, Workout, Exercise, Set } from '../types'
import { getExercisesBySplit, getAllExercises, getLastExerciseSessions } from '../db/queries'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import CreateExerciseForm from '../components/CreateExerciseForm'

interface ExercisePickerProps {
  onNavigate: (view: AppView) => void
  workout: Workout | null
  onSelectExercise: (exercise: Exercise) => void
}

type LastSetMap = Record<number, Set | null>

function groupByMuscle(exercises: Exercise[]): Record<string, Exercise[]> {
  return exercises.reduce((acc, exercise) => {
    const group = exercise.muscleGroup
    if (!acc[group]) acc[group] = []
    acc[group].push(exercise)
    return acc
  }, {} as Record<string, Exercise[]>)
}

export default function ExercisePicker({
  onNavigate,
  workout,
  onSelectExercise
}: ExercisePickerProps) {
  const [splitExercises, setSplitExercises] = useState<Exercise[]>([])
  const [otherExercises, setOtherExercises] = useState<Exercise[]>([])
  const [showOther, setShowOther] = useState(false)
  const [lastSets, setLastSets] = useState<LastSetMap>({})
  const [search, setSearch] = useState('')
  const [creating, setCreating] = useState(false)
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})
  const [expandedOtherGroups, setExpandedOtherGroups] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!workout) return

    const load = async () => {
      const split = await getExercisesBySplit(workout.workoutSplit)
      const all = await getAllExercises()
      const other = all.filter(e => e.workoutSplit !== workout.workoutSplit)

      setSplitExercises(split)
      setOtherExercises(other)

      // collapse all split groups by default
      const splitGroups = groupByMuscle(split)
      const defaultExpanded: Record<string, boolean> = {}
      Object.keys(splitGroups).forEach(g => { defaultExpanded[g] = false })
      setExpandedGroups(defaultExpanded)

      // collapse all other groups by default
      const otherGroups = groupByMuscle(other)
      const defaultExpandedOther: Record<string, boolean> = {}
      Object.keys(otherGroups).forEach(g => { defaultExpandedOther[g] = false })
      setExpandedOtherGroups(defaultExpandedOther)

      // load the last set each exercise was done with, from whichever workout last included it
      const sessions = await getLastExerciseSessions()
      const last: LastSetMap = {}
      for (const [id, session] of Object.entries(sessions)) {
        last[Number(id)] = session.sets[session.sets.length - 1] ?? null
      }
      setLastSets(last)
    }

    load()
  }, [workout])

  const toggleGroup = (group: string, isOther: boolean) => {
    if (isOther) {
      setExpandedOtherGroups(prev => ({ ...prev, [group]: !prev[group] }))
    } else {
      setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }))
    }
  }

  const filteredSplit = splitExercises.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase())
  )
  const filteredOther = otherExercises.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase())
  )

  const splitGroups = groupByMuscle(filteredSplit)
  const otherGroups = groupByMuscle(filteredOther)

  const formatLastSet = (exerciseId: number | undefined): string => {
    if (!exerciseId) return ''
    const last = lastSets[exerciseId]
    if (!last) return 'No previous data'
    return `${last.reps}x${last.weight} ${last.weightUnit}${last.machine ? ` · ${last.machine}` : ''}`
  }

  const renderGroups = (
    groups: Record<string, Exercise[]>,
    isOther: boolean
  ) => {
    const expandedMap = isOther ? expandedOtherGroups : expandedGroups

    return Object.entries(groups).map(([muscleGroup, exercises]) => {
      const isExpanded = expandedMap[muscleGroup] ?? false

      return (
        <div key={muscleGroup}>
          {/* Group header — tappable */}
          <button
            onClick={() => toggleGroup(muscleGroup, isOther)}
            style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'none',
              border: 'none',
              padding: '10px 0',
              cursor: 'pointer'
            }}
          >
            <span style={{
              fontSize: '11px',
              color: 'var(--color-text-tertiary)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontWeight: '500'
            }}>
              {muscleGroup}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                {exercises.length}
              </span>
              <span style={{
                fontSize: '12px',
                color: 'var(--color-text-tertiary)',
                transition: 'transform 0.2s ease',
                display: 'inline-block',
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
              }}>
                ▾
              </span>
            </div>
          </button>

          {/* Exercise list — collapsible */}
          {isExpanded && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginBottom: '8px'
            }}>
              {exercises.map(exercise => (
                <div
                  key={exercise.id}
                  onClick={() => onSelectExercise(exercise)}
                  style={{
                    background: 'var(--color-background-secondary)',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{
                      fontSize: '15px',
                      fontWeight: '500',
                      color: 'var(--color-text-primary)'
                    }}>
                      {exercise.name}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                      {exercise.equipment}
                    </span>
                  </div>
                  <span style={{
                    fontSize: '12px',
                    color: 'var(--color-text-secondary)',
                    textAlign: 'right',
                    maxWidth: '110px'
                  }}>
                    {formatLastSet(exercise.id)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )
    })
  }

  return (
    <Screen>
      <PageHeader
        title="Add Exercise"
        onBack={() => onNavigate('current-workout')}
      />

      {/* Search */}
      <input
        type="text"
        placeholder="Search exercises..."
        value={search}
        onChange={e => {
          setSearch(e.target.value)
          // expand all groups when searching
          if (e.target.value) {
            const allSplitGroups = groupByMuscle(splitExercises)
            const allOtherGroups = groupByMuscle(otherExercises)
            const expanded: Record<string, boolean> = {}
            Object.keys(allSplitGroups).forEach(g => { expanded[g] = true })
            setExpandedGroups(expanded)
            const expandedOther: Record<string, boolean> = {}
            Object.keys(allOtherGroups).forEach(g => { expandedOther[g] = true })
            setExpandedOtherGroups(expandedOther)
          }
        }}
        style={{
          width: '100%',
          padding: '12px 14px',
          fontSize: '15px',
          background: 'var(--color-background-secondary)',
          border: '1px solid var(--color-border-tertiary)',
          borderRadius: '10px',
          color: 'var(--color-text-primary)',
          boxSizing: 'border-box',
          outline: 'none'
        }}
      />

      {/* Exercise list */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {renderGroups(splitGroups, false)}

        {/* Other section */}
        <div style={{ marginTop: '8px' }}>
          <button
            onClick={() => setShowOther(v => !v)}
            style={{
              width: '100%',
              padding: '14px',
              background: 'var(--color-background-secondary)',
              border: 'none',
              borderRadius: '12px',
              fontSize: '15px',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span>Other Exercises</span>
            <span style={{
              transition: 'transform 0.2s ease',
              display: 'inline-block',
              transform: showOther ? 'rotate(180deg)' : 'rotate(0deg)'
            }}>
              ▾
            </span>
          </button>

          {showOther && (
            <div style={{ marginTop: '8px' }}>
              {renderGroups(otherGroups, true)}
            </div>
          )}
        </div>

        {/* Create custom exercise */}
        {creating ? (
          <CreateExerciseForm
            defaultSplit={workout?.workoutSplit ?? 'Push'}
            muscleGroups={[...new Set([...splitExercises, ...otherExercises].map(e => e.muscleGroup))].sort()}
            onCreated={onSelectExercise}
            onCancel={() => setCreating(false)}
          />
        ) : (
        <button
          onClick={() => setCreating(true)}
          style={{
            width: '100%',
            marginTop: '12px',
            padding: '14px',
            background: 'transparent',
            border: '1px solid var(--color-border-tertiary)',
            borderRadius: '12px',
            fontSize: '15px',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer'
          }}
        >
          + Create Custom Exercise
        </button>
        )}
      </div>
    </Screen>
  )
}