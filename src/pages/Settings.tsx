import { useEffect, useState } from 'react'
import type { AppView, UserSettings} from '../types'

interface SettingsProps {
  onNavigate: (view: AppView) => void
}

const unitsOptions = ['kg', 'lbs']
const defaultUnit = 'lbs'


export default function Settings({ onNavigate }: SettingsProps) {
    const [units, setUnits] = useState(defaultUnit)
    

    
    const handleStart = () => {
        const settings: UserSettings = {
            weightUnit: units,
        }

        localStorage.setItem('userSettings', JSON.stringify(settings))
        onNavigate('home')
    }

  return <div>Settings</div>

}