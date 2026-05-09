import { useState } from 'react'
import type { AppView, BodyMetrics } from '../types'
import { loadProfile, saveBodyMetrics, loadLatestBodyMetrics } from '../utils'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import FormSection from '../components/FormSection'
import SegmentedControl from '../components/SegmentedControl'
import PrimaryButton from '../components/PrimaryButton'
import SecondaryButton from '../components/SecondaryButton'
import Card from '../components/Card'

interface WeightCheckinProps {
  onNavigate: (view: AppView) => void
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  fontSize: '15px',
  background: 'var(--color-background-secondary)',
  border: '0.5px solid var(--color-border-tertiary)',
  borderRadius: '10px',
  color: 'var(--color-text-primary)',
  boxSizing: 'border-box' as const,
  outline: 'none'
}

export default function WeightCheckin({ onNavigate }: WeightCheckinProps) {
  const profile = loadProfile()
  const latest = loadLatestBodyMetrics()
  const preferredUnit = profile?.weightUnit ?? 'lbs'

  const [weight, setWeight] = useState<number | null>(latest?.weight ?? null)
  const [weightUnit, setWeightUnit] = useState<'lbs' | 'kg'>(latest?.weightUnit ?? preferredUnit)
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    if (!weight) return
    const entry: BodyMetrics = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      weight,
      weightUnit,
      notes: notes.trim() || undefined
    }
    saveBodyMetrics(entry)
    setSaved(true)
    setTimeout(() => onNavigate('home'), 1000)
  }

  return (
    <Screen>
      <PageHeader
        title="Log Weight"
        onBack={() => onNavigate('home')}
      />

      {latest && (
        <Card>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            Last logged
          </span>
          <span style={{ fontSize: '15px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
            {latest.weight} {latest.weightUnit} — {latest.date}
          </span>
        </Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>

        <FormSection label="Current Weight">
          <SegmentedControl
            options={['lbs', 'kg'] as const}
            value={weightUnit}
            onChange={setWeightUnit}
            fullWidth={false}
          />
          <div style={{ marginTop: '8px' }}>
            <input
              style={inputStyle}
              type="number"
              placeholder={weightUnit === 'lbs' ? 'e.g. 175' : 'e.g. 80'}
              value={weight ?? ''}
              onChange={e => setWeight(Number(e.target.value))}
            />
          </div>
        </FormSection>

        <FormSection label="Notes (optional)">
          <input
            style={inputStyle}
            type="text"
            placeholder="e.g. morning weight, after workout..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </FormSection>

        <button
          onClick={() => onNavigate('body-metrics')}
          style={{
            background: 'none',
            border: 'none',
            padding: '0',
            fontSize: '14px',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer',
            textAlign: 'left',
            textDecoration: 'underline'
          }}
        >
          View body metrics history →
        </button>

      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <PrimaryButton
          onClick={handleSave}
          disabled={!weight || saved}
          color={saved ? '#4caf50' : undefined}
        >
          {saved ? 'Saved ✓' : 'Log Weight'}
        </PrimaryButton>
        <SecondaryButton onClick={() => onNavigate('home')}>Cancel</SecondaryButton>
      </div>

    </Screen>
  )
}