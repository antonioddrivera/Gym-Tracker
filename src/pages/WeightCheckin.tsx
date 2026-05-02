import { useState } from 'react'
import type { AppView, BodyMetrics } from '../types'
import { loadProfile, saveBodyMetrics, loadLatestBodyMetrics } from '../utils'
import { ChevronLeft } from 'lucide-react'

interface WeightCheckinProps {
  onNavigate: (view: AppView) => void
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

  const labelStyle = {
    fontSize: '13px',
    color: 'var(--color-text-secondary)',
    marginBottom: '6px',
    display: 'block' as const
  }

  const sectionStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '6px'
  }

  const segmentContainerStyle = {
    display: 'flex',
    background: 'var(--color-background-secondary)',
    borderRadius: '8px',
    padding: '3px',
    gap: '2px'
  }

  const segmentButton = (active: boolean) => ({
    flex: 1,
    background: active ? 'var(--color-background-primary)' : 'transparent',
    border: active ? '0.5px solid var(--color-border-tertiary)' : 'none',
    borderRadius: '6px',
    padding: '8px 4px',
    fontSize: '13px',
    fontWeight: active ? '500' : '400',
    color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.15s ease'
  })

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100dvh',
      padding: '24px',
      boxSizing: 'border-box',
      gap: '24px'
    }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        paddingTop: '8px',
        position: 'relative'
      }}>
        <button
          onClick={() => onNavigate('home')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            color: 'var(--color-text-primary)'
          }}
        >
          <ChevronLeft size={24} />
        </button>
        <h1 style={{
          fontSize: '18px',
          fontWeight: '500',
          margin: '0',
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'var(--color-text-primary)'
        }}>
          Log Weight
        </h1>
      </div>

      {/* Latest weight callout */}
      {latest && (
        <div style={{
          background: 'var(--color-background-secondary)',
          borderRadius: '12px',
          padding: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            Last logged
          </span>
          <span style={{ fontSize: '15px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
            {latest.weight} {latest.weightUnit} — {latest.date}
          </span>
        </div>
      )}

      {/* Form */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>

        {/* Weight input */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Current Weight</label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ ...segmentContainerStyle, width: 'auto' }}>
              {(['lbs', 'kg'] as const).map(unit => (
                <button
                  key={unit}
                  onClick={() => setWeightUnit(unit)}
                  style={{ ...segmentButton(weightUnit === unit), padding: '8px 20px' }}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
          <input
            style={inputStyle}
            type="number"
            placeholder={weightUnit === 'lbs' ? 'e.g. 175' : 'e.g. 80'}
            value={weight ?? ''}
            onChange={e => setWeight(Number(e.target.value))}
          />
        </div>

        {/* Notes */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Notes (optional)</label>
          <input
            style={inputStyle}
            type="text"
            placeholder="e.g. morning weight, after workout..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </div>

        {/* Body Metrics link */}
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

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button
          onClick={handleSave}
          disabled={!weight || saved}
          style={{
            width: '100%',
            padding: '14px',
            background: saved ? '#4caf50' : 'var(--color-text-primary)',
            color: 'var(--color-background-primary)',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: weight ? 'pointer' : 'not-allowed',
            opacity: weight ? 1 : 0.5,
            transition: 'background 0.3s ease'
          }}
        >
          {saved ? 'Saved ✓' : 'Log Weight'}
        </button>
        <button
          onClick={() => onNavigate('home')}
          style={{
            width: '100%',
            padding: '14px',
            background: 'transparent',
            color: 'var(--color-text-secondary)',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '12px',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          Cancel
        </button>
      </div>

    </div>
  )
}