import type { AppView } from '../types'

interface CompleteScreenProps {
  onNavigate: (view: AppView) => void
}

export default function CompleteScreen({ onNavigate }: CompleteScreenProps) {
  return (
    <button onClick={() => onNavigate('home')}>
      Done! (Back to home)
    </button>
  )
}