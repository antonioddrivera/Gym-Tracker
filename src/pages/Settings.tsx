// src/pages/Settings.tsx
import type { AppView } from '../types'

interface SettingsProps {
  onNavigate: (view: AppView) => void
}

export default function Settings({ onNavigate }: SettingsProps) {
  return <div>Settings  </div>
}