import { useState, useEffect } from 'react'
import type { AppView, UserProfile } from '../types'
import { saveProfile, loadProfile, calculateAge, heightToFeetInches, feetInchesToHeight } from '../utils'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import ExpandableField from '../components/ExpandableField'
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

type ProfileField = 'name' | 'sex' | 'dob' | 'height' | 'weightUnit'

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  fontSize: '15px',
  background: 'var(--color-background-primary)',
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
  const [openField, setOpenField] = useState<ProfileField | null>(null)
  const [profileId, setProfileId] = useState<number | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  // only one field open at a time; tapping the open one closes it
  const toggleField = (field: ProfileField) =>
    setOpenField(current => current === field ? null : field)

  useEffect(() => {
    loadProfile().then(existing => {
      if (!existing) return
      setProfileId(existing.id)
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
    }).catch(err => console.error('Failed to load profile', err))
  }, [])

  const dateOfBirth = birthYear && birthMonth && birthDay
    ? `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`
    : ''

  const age = dateOfBirth ? calculateAge(dateOfBirth) : null

  const handleSave = async () => {
    const profile: UserProfile = {
      id: profileId ?? Date.now(),
      name,
      sex,
      dateOfBirth,
      height: heightUnit === 'ft'
        ? feetInchesToHeight(heightFeet, heightInches)
        : heightCm ?? 0,
      heightUnit,
      weightUnit
    }
    try {
      await saveProfile(profile)
      onNavigate('home')
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save profile')
    }
  }

  return (
    <Screen>
      <PageHeader
        title="Profile"
        onBack={() => onNavigate('home')}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>

        <ExpandableField
          label="Name"
          value={name || 'Not set'}
          expanded={openField === 'name'}
          onToggle={() => toggleField('name')}
        >
          <input
            autoFocus
            style={inputStyle}
            type="text"
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && setOpenField(null)}
          />
        </ExpandableField>

        <ExpandableField
          label="Sex"
          value={capitalize(sex)}
          expanded={openField === 'sex'}
          onToggle={() => toggleField('sex')}
        >
          <SegmentedControl
            options={['male', 'female', 'other'] as const}
            value={sex}
            onChange={v => { setSex(v); setOpenField(null) }}
            format={capitalize}
          />
        </ExpandableField>

        <ExpandableField
          label="Date of Birth"
          value={dateOfBirth
            ? `${months[birthMonth! - 1]} ${birthDay}, ${birthYear} (${age})`
            : 'Not set'}
          expanded={openField === 'dob'}
          onToggle={() => toggleField('dob')}
        >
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
        </ExpandableField>

        <ExpandableField
          label="Height"
          value={heightUnit === 'ft'
            ? `${heightFeet} ft ${heightInches} in`
            : heightCm ? `${heightCm} cm` : 'Not set'}
          expanded={openField === 'height'}
          onToggle={() => toggleField('height')}
        >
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
                inputMode="decimal"
                placeholder="e.g. 178"
                value={heightCm ?? ''}
                onChange={e => setHeightCm(Number(e.target.value))}
              />
            )}
          </div>
        </ExpandableField>

        <ExpandableField
          label="Preferred Weight Unit"
          value={weightUnit}
          expanded={openField === 'weightUnit'}
          onToggle={() => toggleField('weightUnit')}
        >
          <SegmentedControl
            options={['lbs', 'kg'] as const}
            value={weightUnit}
            onChange={v => { setWeightUnit(v); setOpenField(null) }}
          />
        </ExpandableField>

      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {saveError && (
          <p style={{ fontSize: '14px', color: '#f44336', margin: 0, textAlign: 'center' }}>{saveError}</p>
        )}
        <PrimaryButton onClick={handleSave}>Save</PrimaryButton>
        <SecondaryButton onClick={() => onNavigate('home')}>Cancel</SecondaryButton>
      </div>

    </Screen>
  )
}