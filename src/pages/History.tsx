import type { AppView, Workout } from '../types'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import EmptyState from '../components/EmptyState'

interface HistoryProps {
  onNavigate: (view: AppView) => void
  onSelectWorkout: (id: number) => void
  workouts: Workout[]
}

export default function History({ onNavigate, onSelectWorkout, workouts }: HistoryProps) {
  const sorted = [...workouts].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  return (
    <Screen>
      <PageHeader
        title="History"
        onBack={() => onNavigate('home')}
      />
      {sorted.length === 0 ? (
        <EmptyState message="No workouts yet" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {sorted.map(workout => (
            <Card
              key={workout.id}
              onClick={() => {
                if (workout.id) onSelectWorkout(workout.id)
                onNavigate('workout-summary')
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{
                  fontSize: '15px',
                  fontWeight: '500',
                  color: 'var(--color-text-primary)'
                }}>
                  {workout.label} Day
                </span>
                <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                  {new Date(workout.date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                  {workout.location && ` · ${workout.location}`}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                  {workout.totalVolume >= 1000
                    ? `${(workout.totalVolume / 1000).toFixed(1)}k`
                    : workout.totalVolume.toLocaleString()
                  } lbs
                </span>
                <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
                  Total volume
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Screen>
  )
}