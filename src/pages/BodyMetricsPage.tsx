import { useState, useEffect } from 'react'
import type { AppView, BodyMetrics } from '../types'
import { loadAllBodyMetrics } from '../utils'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import EmptyState from '../components/EmptyState'

interface BodyMetricsPageProps {
  onNavigate: (view: AppView) => void
}

export default function BodyMetricsPage({ onNavigate }: BodyMetricsPageProps) {
  const [entries, setEntries] = useState<BodyMetrics[]>([])

  useEffect(() => {
    loadAllBodyMetrics()  // already newest first
      .then(setEntries)
      .catch(err => console.error('Failed to load body metrics', err))
  }, [])

  return (
    <Screen>
      <PageHeader
        title="Body Metrics"
        onBack={() => onNavigate('home')}
        rightAction={
          <button
            onClick={() => onNavigate('weight-checkin')}
            style={{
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
        }
      />

      {entries.length === 0 ? (
        <EmptyState
          message="No entries yet"
          actionLabel="Log your first weight"
          onAction={() => onNavigate('weight-checkin')}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {entries.map((entry, index) => {
            const prev = entries[index + 1]
            const diff = prev ? entry.weight - prev.weight : null
            const diffColor = diff === null
              ? 'var(--color-text-tertiary)'
              : diff < 0 ? '#4caf50'
              : diff > 0 ? '#f44336'
              : 'var(--color-text-tertiary)'

            return (
              <Card key={entry.id}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{
                    fontSize: '15px',
                    fontWeight: '500',
                    color: 'var(--color-text-primary)'
                  }}>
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
              </Card>
            )
          })}
        </div>
      )}
    </Screen>
  )
}