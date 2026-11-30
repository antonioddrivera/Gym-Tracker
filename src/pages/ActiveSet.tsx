import { useState, useEffect, useRef } from 'react'
import type { AppView, Exercise, Set, Workout } from '../types'
import { getLastSetForExerciseInSplit, getLastWorkoutForSplit } from '../db/queries'
import { formatWorkoutDate } from '../utils'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import { X } from 'lucide-react'

interface ActiveSetProps {
  onNavigate: (view: AppView) => void
  exercise: Exercise | null
  workoutId: number | null
  workout: Workout | null
  pendingSets: Set[]
  onAddSet: (set: Set) => void
  onUpdateSet: (set: Set) => void
  onDeleteSet: (set: Set) => void
}

const REPS_OPTIONS = Array.from({ length: 50 }, (_, i) => i + 1)
const WEIGHT_OPTIONS = Array.from({ length: 201 }, (_, i) => i * 5)

function WheelPicker({
  options,
  value,
  onChange,
  onClose,
  unit,
  allowTyping = false
}: {
  options: number[]
  value: number
  onChange: (val: number) => void
  onClose: () => void
  unit?: string
  allowTyping?: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const itemHeight = 56
  const [typing, setTyping] = useState(false)
  const [inputText, setInputText] = useState('')

  useEffect(() => {
    const index = options.indexOf(value)
    if (containerRef.current && index !== -1) {
      containerRef.current.scrollTop = index * itemHeight
    }
  }, [])

  const handleScroll = () => {
    if (!containerRef.current) return
    const index = Math.round(containerRef.current.scrollTop / itemHeight)
    const clamped = Math.max(0, Math.min(index, options.length - 1))
    onChange(options[clamped])
  }

  const handleTypeConfirm = () => {
    const n = parseFloat(inputText)
    if (!isNaN(n) && n >= 0) onChange(n)
    setTyping(false)
    setInputText('')
  }

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.4)',
          zIndex: 100
        }}
      />
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'var(--color-background-primary)',
        borderRadius: '20px 20px 0 0',
        zIndex: 101,
        padding: '16px 24px 48px'
      }}>
        <div style={{
          width: '40px',
          height: '4px',
          background: 'var(--color-border-tertiary)',
          borderRadius: '2px',
          margin: '0 auto 16px'
        }} />

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '12px'
        }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            {unit ? `Select ${unit}` : 'Select'}
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            {allowTyping && (
              <button
                onClick={() => {
                  setTyping(v => !v)
                  setInputText('')
                }}
                style={{
                  background: typing
                    ? 'var(--color-background-secondary)'
                    : 'transparent',
                  border: '1px solid var(--color-border-tertiary)',
                  borderRadius: '8px',
                  padding: '6px 14px',
                  fontSize: '13px',
                  color: 'var(--color-text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {typing ? 'Wheel' : 'Type'}
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                background: 'var(--color-text-primary)',
                color: 'var(--color-text-on-primary)',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 16px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Done
            </button>
          </div>
        </div>

        {typing ? (
          <div style={{ padding: '24px 0' }}>
            <input
              autoFocus
              type="number"
              placeholder={String(value)}
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleTypeConfirm()}
              style={{
                width: '100%',
                padding: '16px',
                fontSize: '36px',
                fontWeight: '500',
                textAlign: 'center',
                background: 'var(--color-background-secondary)',
                border: '1px solid var(--color-border-tertiary)',
                borderRadius: '12px',
                color: 'var(--color-text-primary)',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            <button
              onClick={handleTypeConfirm}
              style={{
                width: '100%',
                marginTop: '12px',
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
              Confirm
            </button>
          </div>
        ) : (
          <div style={{ position: 'relative', height: `${itemHeight * 5}px` }}>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              height: `${itemHeight}px`,
              transform: 'translateY(-50%)',
              background: 'var(--color-background-secondary)',
              borderRadius: '10px',
              pointerEvents: 'none',
              zIndex: 1
            }} />
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '80px',
              background: 'linear-gradient(to bottom, var(--color-background-primary), transparent)',
              pointerEvents: 'none',
              zIndex: 2
            }} />
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '80px',
              background: 'linear-gradient(to top, var(--color-background-primary), transparent)',
              pointerEvents: 'none',
              zIndex: 2
            }} />
            <div
              ref={containerRef}
              onScroll={handleScroll}
              style={{
                height: '100%',
                overflowY: 'scroll',
                scrollSnapType: 'y mandatory',
                scrollbarWidth: 'none',
                paddingTop: `${itemHeight * 2}px`,
                paddingBottom: `${itemHeight * 2}px`
              }}
            >
              {options.map(opt => (
                <div
                  key={opt}
                  style={{
                    height: `${itemHeight}px`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    scrollSnapAlign: 'center',
                    fontSize: '24px',
                    fontWeight: '500',
                    color: opt === value
                      ? 'var(--color-text-primary)'
                      : 'var(--color-text-tertiary)',
                    transition: 'color 0.15s ease'
                  }}
                >
                  {opt % 1 === 0 ? opt : opt.toFixed(1)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default function ActiveSet({
  onNavigate,
  exercise,
  workoutId,
  workout,
  pendingSets,
  onAddSet,
  onUpdateSet,
  onDeleteSet
}: ActiveSetProps) {
  const [weight, setWeight] = useState(45)
  const [reps, setReps] = useState(10)
  const [fineAdjusted, setFineAdjusted] = useState(false)
  const [editingSetId, setEditingSetId] = useState<number | null>(null)
  const [showWeightWheel, setShowWeightWheel] = useState(false)
  const [showRepsWheel, setShowRepsWheel] = useState(false)
  const [lastSession, setLastSession] = useState<{ workout: Workout, sets: Set[] } | null>(null)

  const exerciseSets = pendingSets.filter(s => s.exerciseId === exercise?.id)
  const totalVolume = exerciseSets.reduce((sum, s) => sum + s.volume, 0)
  const compact = exerciseSets.length > 4  // shrink rows so more fit before the list has to scroll

  useEffect(() => {
    if (!exercise?.id || !workout) return
    const load = async () => {
      const last = await getLastSetForExerciseInSplit(exercise.id!, workout.workoutSplit)
      if (last) {
        setWeight(last.weight)
        setReps(last.reps)
      }
    }
    load()
  }, [exercise, workout])

  useEffect(() => {
    if (!exercise?.id || !workout) return
    getLastWorkoutForSplit(workout.workoutSplit).then(last => {
      const sets = last?.sets.filter(s => s.exerciseId === exercise.id) ?? []
      setLastSession(last && sets.length > 0 ? { workout: last.workout, sets } : null)
    })
  }, [exercise, workout])

  const handleFineToggle = (checked: boolean) => {
    setFineAdjusted(checked)
    if (checked) {
      setWeight(w => w + 2.5)
    } else {
      setWeight(w => Math.round((w - 2.5) / 5) * 5)
    }
  }

  const handleAddSet = () => {
    if (!exercise?.id) return
    const tempWorkoutId = workoutId ?? Date.now()

    if (editingSetId !== null) {
      const existing = exerciseSets.find(s => s.id === editingSetId)
      if (existing) {
        onUpdateSet({ ...existing, reps, weight, volume: reps * weight })
      }
      setEditingSetId(null)
    } else {
      const newSet: Set = {
        id: Date.now(),
        workoutId: tempWorkoutId,
        exerciseId: exercise.id,
        setNumber: exerciseSets.length + 1,
        reps,
        weight,
        weightUnit: 'lbs',
        volume: reps * weight
      }
      onAddSet(newSet)
    }
  }

  const handleDeleteSet = (set: Set) => {
    if (editingSetId === set.id) setEditingSetId(null)
    onDeleteSet(set)
  }

  const handleEditSet = (set: Set) => {
    setWeight(set.weight)
    setReps(set.reps)
    setEditingSetId(set.id ?? null)
  }

  const valueButtonStyle = {
    background: 'var(--color-background-secondary)',
    border: '1px solid var(--color-border-tertiary)',
    borderRadius: '12px',
    padding: '12px',
    fontSize: '32px',
    fontWeight: '500',
    color: 'var(--color-text-primary)',
    cursor: 'pointer',
    textAlign: 'center' as const,
    width: '100%'
  }

  const labelStyle = {
    fontSize: '13px',
    color: 'var(--color-text-secondary)',
    marginBottom: '6px',
    display: 'block' as const
  }

  return (
    <Screen fitScreen gap={16}>
      {showRepsWheel && (
        <WheelPicker
          options={REPS_OPTIONS}
          value={reps}
          onChange={setReps}
          onClose={() => setShowRepsWheel(false)}
          unit="reps"
        />
      )}

      {showWeightWheel && (
        <WheelPicker
          options={WEIGHT_OPTIONS}
          value={fineAdjusted ? weight - 2.5 : weight}
          onChange={val => setWeight(fineAdjusted ? val + 2.5 : val)}
          onClose={() => setShowWeightWheel(false)}
          unit="weight"
          allowTyping
        />
      )}

      <PageHeader
        title={exercise?.name ?? 'Add Set'}
        onBack={() => onNavigate('current-workout')}
      />

      {/* Last time this exercise was done, for reference */}
      {lastSession && lastSession.sets.length > 0 && (
        <div style={{ textAlign: 'left', marginTop: '-8px' }}>
          <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', margin: 0 }}>
            Last {lastSession.workout.workoutSplit} day · {formatWorkoutDate(lastSession.workout.date)}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: '2px 0 0' }}>
            {lastSession.sets.map(s => `${s.reps}×${s.weight % 1 === 0 ? s.weight : s.weight.toFixed(1)}`).join('  ·  ')} {lastSession.sets[0].weightUnit}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', margin: '2px 0 0' }}>
            {lastSession.sets.reduce((sum, s) => sum + s.volume, 0).toLocaleString()} {lastSession.sets[0].weightUnit} total volume
          </p>
        </div>
      )}

      {/* Exercise meta */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <span style={{
          fontSize: '12px',
          color: 'var(--color-text-secondary)',
          background: 'var(--color-background-secondary)',
          borderRadius: '6px',
          padding: '4px 10px'
        }}>
          {exercise?.equipment}
        </span>
        <span style={{
          fontSize: '12px',
          color: 'var(--color-text-secondary)',
          background: 'var(--color-background-secondary)',
          borderRadius: '6px',
          padding: '4px 10px'
        }}>
          {exercise?.muscleGroup}
        </span>
      </div>

      {/* Completed sets: this list scrolls on its own so the controls below always stay on screen */}
      <div style={{
        flex: 1,
        minHeight: 0,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? '4px' : '8px'
      }}>
        {exerciseSets.length > 0 && (
          <p style={{
            fontSize: '11px',
            color: 'var(--color-text-tertiary)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            margin: 0
          }}>
            Sets — {totalVolume.toLocaleString()} lbs total
          </p>
        )}
        {exerciseSets.map((set, index) => (
          <div
            key={set.id}
            onClick={() => handleEditSet(set)}
            style={{
              flexShrink: 0,
              background: editingSetId === set.id
                ? 'var(--color-background-info)'
                : 'var(--color-background-secondary)',
              borderRadius: '10px',
              padding: compact ? '6px 8px 6px 12px' : '10px 8px 10px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              border: editingSetId === set.id
                ? '1px solid var(--color-border-info)'
                : '1px solid transparent'
            }}
          >
            <span style={{ fontSize: compact ? '12px' : '13px', color: 'var(--color-text-secondary)', width: '44px' }}>
              Set {index + 1}
            </span>
            <span style={{ flex: 1, textAlign: 'center', fontSize: compact ? '14px' : '15px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
              {set.reps} x {set.weight} lbs
            </span>
            <span style={{ fontSize: compact ? '12px' : '13px', color: 'var(--color-text-secondary)' }}>
              {set.volume.toLocaleString()} lbs
            </span>
            <button
              aria-label={`Delete set ${index + 1}`}
              onClick={e => {
                e.stopPropagation()  // don't also start editing this set
                handleDeleteSet(set)
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px',
                cursor: 'pointer',
                color: 'var(--color-text-tertiary)',
                display: 'flex'
              }}
            >
              <X size={compact ? 16 : 18} />
            </button>
          </div>
        ))}
      </div>

      {/* Input controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>

        {/* Reps */}
        <div>
          <label style={labelStyle}>Reps</label>
          <button
            onClick={() => setShowRepsWheel(true)}
            style={valueButtonStyle}
          >
            {reps}
          </button>
        </div>

        {/* Weight */}
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '6px'
          }}>
            <label style={{ ...labelStyle, marginBottom: 0 }}>Weight (lbs)</label>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '13px',
              color: fineAdjusted
                ? 'var(--color-text-primary)'
                : 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontWeight: fineAdjusted ? '500' : '400'
            }}>
              <input
                type="checkbox"
                checked={fineAdjusted}
                onChange={e => handleFineToggle(e.target.checked)}
                style={{ margin: 0 }}
              />
              +2.5
            </label>
          </div>
          <button
            onClick={() => setShowWeightWheel(true)}
            style={valueButtonStyle}
          >
            {weight % 1 === 0 ? weight : weight.toFixed(1)}
          </button>
        </div>

      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button
          onClick={handleAddSet}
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
          {editingSetId !== null ? 'Update Set' : 'Add Set'}
        </button>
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
          Done
        </button>
      </div>

    </Screen>
  )
}