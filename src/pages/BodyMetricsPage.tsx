import { useState, useEffect } from 'react'
import type { AppView, BodyMetrics } from '../types'
import { loadAllBodyMetrics } from '../utils'
import { ChevronLeft } from 'lucide-react'

interface BodyMetricsPageProps {
  onNavigate: (view: AppView) => void
}

export default function BodyMetricsPage({ onNavigate }: BodyMetricsPageProps) {
  const [entries, setEntries] = useState<BodyMetrics[]>([])

  useEffect(() => {
    const all = loadAllBodyMetrics()
    const sorted = all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    setEntries(sorted)
  }, [])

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
          Body Metrics
        </h1>
        <button
          onClick={() => onNavigate('weight-checkin')}
          style={{
            position: 'absolute',
            right: 0,
            background: 'none',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '8px',
            padding: '6px 12px',
            fontSize: '13px',
            color: 'var(--color-text-primary)',
            cursor: 'pointer'
          }}
        >
          + Log
        </button>
      </div>

      {/* Entries */}
      {entries.length === 0 ? (
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px'
        }}>
          <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', margin: 0 }}>
            No entries yet
          </p>
          <button
            onClick={() => onNavigate('weight-checkin')}
            style={{
              background: 'var(--color-text-primary)',
              color: 'var(--color-background-primary)',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '15px',
              cursor: 'pointer'
            }}
          >
            Log your first weight
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {entries.map((entry, index) => {
            const prev = entries[index + 1]
            const diff = prev ? entry.weight - prev.weight : null
            const diffColor = diff === null ? 'var(--color-text-tertiary)'
              : diff < 0 ? '#4caf50'
              : diff > 0 ? '#f44336'
              : 'var(--color-text-tertiary)'

            return (
              <div
                key={entry.id}
                style={{
                  background: 'var(--color-background-secondary)',
                  borderRadius: '12px',
                  padding: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
                    {entry.weight} {entry.weightUnit}
                  </span>
                  {entry.notes && (
                    <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                      {entry.notes}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                    {entry.date}
                  </span>
                  {diff !== null && (
                    <span style={{ fontSize: '12px', color: diffColor }}>
                      {diff > 0 ? '+' : ''}{diff.toFixed(1)} {entry.weightUnit}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}