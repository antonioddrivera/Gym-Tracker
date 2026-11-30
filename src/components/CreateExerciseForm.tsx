import { useState } from 'react'
import type { Exercise } from '../types'
import { addCustomExercise } from '../db/queries'
import FormSection from './FormSection'
import PrimaryButton from './PrimaryButton'
import SecondaryButton from './SecondaryButton'

interface CreateExerciseFormProps {
  defaultSplit: string
  muscleGroups: string[]   // existing groups to pick from
  onCreated: (exercise: Exercise) => void
  onCancel: () => void
}

const EQUIPMENT = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight']
const SPLITS = ['Push', 'Pull', 'Legs', 'Upper', 'Lower']
const NEW_GROUP = '__new__'

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  fontSize: '15px',
  background: 'var(--color-background-primary)',
  border: '1px solid var(--color-border-tertiary)',
  borderRadius: '10px',
  color: 'var(--color-text-primary)',
  boxSizing: 'border-box' as const,
  outline: 'none'
}

export default function CreateExerciseForm({
  defaultSplit,
  muscleGroups,
  onCreated,
  onCancel
}: CreateExerciseFormProps) {
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState(muscleGroups[0] ?? NEW_GROUP)
  const [newGroup, setNewGroup] = useState('')
  const [equipment, setEquipment] = useState(EQUIPMENT[0])
  const [workoutSplit, setWorkoutSplit] = useState(defaultSplit)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const group = muscleGroup === NEW_GROUP ? newGroup.trim() : muscleGroup
  const canSave = name.trim() !== '' && group !== '' && !saving

  const handleSave = async () => {
    if (!canSave) return
    setSaving(true)
    setError(null)
    try {
      const exercise = await addCustomExercise({ name: name.trim(), muscleGroup: group, equipment, workoutSplit })
      onCreated(exercise)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create exercise')
      setSaving(false)
    }
  }

  return (
    <div style={{
      marginTop: '12px',
      padding: '16px',
      background: 'var(--color-background-secondary)',
      border: '1px solid var(--color-border-tertiary)',
      borderRadius: '12px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    }}>
      <FormSection label="Exercise Name">
        <input
          autoFocus
          style={inputStyle}
          type="text"
          placeholder="e.g. Hammer Curl"
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </FormSection>

      <FormSection label="Muscle Group">
        <select style={inputStyle} value={muscleGroup} onChange={e => setMuscleGroup(e.target.value)}>
          {muscleGroups.map(g => (
            <option key={g} value={g}>{g}</option>
          ))}
          <option value={NEW_GROUP}>New group...</option>
        </select>
        {muscleGroup === NEW_GROUP && (
          <input
            style={{ ...inputStyle, marginTop: '8px' }}
            type="text"
            placeholder="e.g. Forearms"
            value={newGroup}
            onChange={e => setNewGroup(e.target.value)}
          />
        )}
      </FormSection>

      <FormSection label="Equipment">
        <select style={inputStyle} value={equipment} onChange={e => setEquipment(e.target.value)}>
          {EQUIPMENT.map(eq => (
            <option key={eq} value={eq}>{eq}</option>
          ))}
        </select>
      </FormSection>

      <FormSection label="Split">
        <select style={inputStyle} value={workoutSplit} onChange={e => setWorkoutSplit(e.target.value)}>
          {SPLITS.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </FormSection>

      {error && (
        <p style={{ fontSize: '14px', color: '#f44336', margin: 0, textAlign: 'center' }}>{error}</p>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <PrimaryButton onClick={handleSave} disabled={!canSave}>
          {saving ? 'Saving...' : 'Create and Add Sets'}
        </PrimaryButton>
        <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>
      </div>
    </div>
  )
}
