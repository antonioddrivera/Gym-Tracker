import type { AppView, UserSettings} from '../types'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import SegmentedControl from '../components/SegmentedControl'
import FormSection from '../components/FormSection'
import SectionHeader from '../components/SectionHeader'
import PrimaryButton from '../components/PrimaryButton'
import SecondaryButton from '../components/SecondaryButton'
import Toggle from '../components/Toggle'

interface CurrentWorkoutProps {
  onNavigate: (view: AppView) => void
  workout: any
}

export default function CurrentWorkout({ onNavigate }: CurrentWorkoutProps) {
  return (
    <Screen>
      <PageHeader
        title="Settings"
        onBack={() => onNavigate('home')}
        
      />
      </Screen>
  )
}