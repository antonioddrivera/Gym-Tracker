import { useState, useEffect } from 'react'
import type { AppView, UserProfile } from '../types'
import { saveProfile, loadProfile, calculateAge, heightToFeetInches, feetInchesToHeight } from '../utils'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import FormSection from '../components/FormSection'
import SectionHeader from '../components/SectionHeader'
import SegmentedControl from '../components/SegmentedControl'
import PrimaryButton from '../components/PrimaryButton'
import SecondaryButton from '../components/SecondaryButton'

interface ProfileProps {
  onNavigate: (view: AppView) => void
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 100 }, (_, i) => currentYear - i)
const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]
const days = Array.from({ length: 31 }, (_, i) => i + 1)
const feetOptions = Array.from({ length: 8 }, (_, i) => i + 1)
const inchesOptions = Array.from({ length: 12 }, (_, i) => i)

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

export default function Profile({ onNavigate }: ProfileProps) {
  const [name, setName] = useState('')
  const [sex, setSex] = useState<'male' | 'female' | 'other'>('male')
  const [birthYear, setBirthYear] = useState<number | null>(null)
  const [birthMonth, setBirthMonth] = useState<number | null>(null)
  const [birthDay, setBirthDay] = useState<number | null>(null)
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('ft')
  const [heightFeet, setHeightFeet] = useState<number>(5)
  const [heightInches, setHeightInches] = useState<number>(0)
  const [heightCm, setHeightCm] = useState<number | null>(null)
  const [weightUnit, setWeightUnit] = useState<'lbs' | 'kg'>('lbs')

  useEffect(() => {
    const existing = loadProfile()
    if (!existing) return
    setName(existing.name)
    setSex(existing.sex)
    setHeightUnit(existing.heightUnit)
    setWeightUnit(existing.weightUnit)
    if (existing.dateOfBirth) {
      const [y, m, d] = existing.dateOfBirth.split('-').map(Number)
      setBirthYear(y)
      setBirthMonth(m)
      setBirthDay(d)
    }
    if (existing.heightUnit === 'ft') {
      const { feet, inches } = heightToFeetInches(existing.height)
      setHeightFeet(feet)
      setHeightInches(inches)
    } else {
      setHeightCm(existing.height)
    }
  }, [])

  const dateOfBirth = birthYear && birthMonth && birthDay
    ? `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`
    : ''

  const age = dateOfBirth ? calculateAge(dateOfBirth) : null

  const handleSave = () => {
    const profile: UserProfile = {
      id: loadProfile()?.id ?? Date.now(),
      name,
      sex,
      dateOfBirth,
      height: heightUnit === 'ft'
        ? feetInchesToHeight(heightFeet, heightInches)
        : heightCm ?? 0,
      heightUnit,
      weightUnit
    }
    saveProfile(profile)
    onNavigate('home')
  }

  return (
    <Screen>
      <PageHeader
        title="Profile"
        onBack={() => onNavigate('home')}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>

        <FormSection label="Name">
          <input
            style={inputStyle}
            type="text"
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </FormSection>

        <FormSection label="Sex">
          <SegmentedControl
            options={['male', 'female', 'other'] as const}
            value={sex}
            onChange={setSex}
            format={o => o.charAt(0).toUpperCase() + o.slice(1)}
          />
        </FormSection>

        <FormSection label={age !== null ? `Date of Birth — ${age} years old` : 'Date of Birth'}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select
              style={{ ...inputStyle, flex: 2 }}
              value={birthMonth ?? ''}
              onChange={e => setBirthMonth(Number(e.target.value))}
            >
              <option value="">Month</option>
              {months.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              style={{ ...inputStyle, flex: 1 }}
              value={birthDay ?? ''}
              onChange={e => setBirthDay(Number(e.target.value))}
            >
              <option value="">Day</option>
              {days.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              style={{ ...inputStyle, flex: 2 }}
              value={birthYear ?? ''}
              onChange={e => setBirthYear(Number(e.target.value))}
            >
              <option value="">Year</option>
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </FormSection>

        <FormSection label="Height">
          <SegmentedControl
            options={['ft', 'cm'] as const}
            value={heightUnit}
            onChange={setHeightUnit}
            fullWidth={false}
          />
          <div style={{ marginTop: '8px' }}>
            {heightUnit === 'ft' ? (
              <div style={{ display: 'flex', gap: '8px' }}>
                <select
                  style={{ ...inputStyle, flex: 1 }}
                  value={heightFeet}
                  onChange={e => setHeightFeet(Number(e.target.value))}
                >
                  {feetOptions.map(f => (
                    <option key={f} value={f}>{f} ft</option>
                  ))}
                </select>
                <select
                  style={{ ...inputStyle, flex: 1 }}
                  value={heightInches}
                  onChange={e => setHeightInches(Number(e.target.value))}
                >
                  {inchesOptions.map(i => (
                    <option key={i} value={i}>{i} in</option>
                  ))}
                </select>
              </div>
            ) : (
              <input
                style={inputStyle}
                type="number"
                placeholder="e.g. 178"
                value={heightCm ?? ''}
                onChange={e => setHeightCm(Number(e.target.value))}
              />
            )}
          </div>
        </FormSection>

        <FormSection label="Preferred Weight Unit">
          <SegmentedControl
            options={['lbs', 'kg'] as const}
            value={weightUnit}
            onChange={setWeightUnit}
            fullWidth={false}
          />
        </FormSection>

      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <PrimaryButton onClick={handleSave}>Save</PrimaryButton>
        <SecondaryButton onClick={() => onNavigate('home')}>Cancel</SecondaryButton>
      </div>

    </Screen>
  )
}