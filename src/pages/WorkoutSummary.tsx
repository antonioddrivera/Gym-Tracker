import type { AppView } from '../types'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'

interface WorkoutSummaryProps {
  onNavigate: (view: AppView) => void
}

export default function WorkoutSummary({ onNavigate }: WorkoutSummaryProps) {
  return (
    <Screen>
      <PageHeader
        title="Workout Summary"
        onBack={() => onNavigate('history')}
      />
      <EmptyState
        message="Workout details coming soon"
        actionLabel="Back to History"
        onAction={() => onNavigate('history')}
      />
    </Screen>
  )
}