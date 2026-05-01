import { useEffect, useState } from 'react'
import type { AppView, UserSettings, BodyMetrics } from '../types'

interface SettingsProps {
  onNavigate: (view: AppView) => void
}

const unitsOptions = ['kg', 'lbs']
const defaultUnit = 'lbs'

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 100 }, (_, i) => currentYear - i)
const months = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
]
const days = Array.from({ length: 31 }, (_, i) => i + 1)
const defaultDateOfBirth = {
    year: currentYear - 30,
    month: 'January',
    day: 1
}

const sexOptions = ['Male', 'Female', 'MtF', 'Ftm', 'Non-binary', 'Other']
const defaultSex = 'Other'

const weightOptions = Array.from({ length: 300 }, (_, i) => i + 1)
const defaultWeight = 200

export default function Settings({ onNavigate }: SettingsProps) {
    const [units, setUnits] = useState(defaultUnit)
    const [sex, setSex] = useState(defaultSex)
    const [weight, setWeight] = useState(defaultWeight)

    const [birthYear, setBirthYear] = useState<number | null>(null)
    const [birthMonth, setBirthMonth] = useState<number | null>(null)
    const [birthDay, setBirthDay] = useState<number | null>(null)
    const dateOfBirth = `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`
    

    
    const handleStart = () => {
        const settings: UserSettings = {
            weightUnit: units,
        }
        const bodyMetrics: BodyMetrics = {
            dateOfBirth,
            sex,
            weight
        }
        localStorage.setItem('userSettings', JSON.stringify(settings))
        localStorage.setItem('bodyMetrics', JSON.stringify(bodyMetrics))
        onNavigate('home')
    }

  return <div>Settings</div>

}