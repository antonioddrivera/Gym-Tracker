import { useState, useEffect } from 'react'
import type { AppView, UserProfile } from '../types'
import { saveProfile, loadProfile, calculateAge, heightToFeetInches, feetInchesToHeight } from '../utils'
import { ChevronLeft } from 'lucide-react'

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

  const labelStyle = {
    fontSize: '13px',
    color: 'var(--color-text-secondary)',
    marginBottom: '6px',
    display: 'block' as const
  }

  const sectionStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '6px'
  }

  const segmentContainerStyle = {
    display: 'flex',
    background: 'var(--color-background-secondary)',
    borderRadius: '8px',
    padding: '3px',
    gap: '2px',
    width: '100%'
  }

  const segmentButton = (active: boolean) => ({
    flex: 1,
    background: active ? 'var(--color-background-primary)' : 'transparent',
    border: active ? '0.5px solid var(--color-border-tertiary)' : 'none',
    borderRadius: '6px',
    padding: '8px 4px',
    fontSize: '13px',
    fontWeight: active ? '500' : '400',
    color: active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.15s ease'
  })

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100dvh',
      padding: '24px',
      boxSizing: 'border-box',
      gap: '24px'
    }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        paddingTop: '8px',
        position: 'relative'
      }}>
        <button
          onClick={() => onNavigate('home')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            color: 'var(--color-text-primary)'
          }}
        >
          <ChevronLeft size={24} />
        </button>
        <h1 style={{
          fontSize: '18px',
          fontWeight: '500',
          margin: '0',
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'var(--color-text-primary)'
        }}>
          Profile
        </h1>
      </div>

      {/* Form */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>

        {/* Name */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Name</label>
          <input
            style={inputStyle}
            type="text"
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>

        {/* Sex */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Sex</label>
          <div style={segmentContainerStyle}>
            {(['male', 'female', 'other'] as const).map(option => (
              <button
                key={option}
                onClick={() => setSex(option)}
                style={segmentButton(sex === option)}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Date of Birth */}
        <div style={sectionStyle}>
          <label style={labelStyle}>
            Date of Birth{age !== null && (
              <span style={{ color: 'var(--color-text-tertiary)' }}> — {age} years old</span>
            )}
          </label>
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
        </div>

        {/* Height */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Height</label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ ...segmentContainerStyle, width: 'auto' }}>
              {(['ft', 'cm'] as const).map(unit => (
                <button
                  key={unit}
                  onClick={() => setHeightUnit(unit)}
                  style={{ ...segmentButton(heightUnit === unit), padding: '8px 20px' }}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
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

        {/* Weight Unit */}
        <div style={sectionStyle}>
          <label style={labelStyle}>Preferred Weight Unit</label>
          <div style={{ ...segmentContainerStyle, width: 'auto' }}>
            {(['lbs', 'kg'] as const).map(unit => (
              <button
                key={unit}
                onClick={() => setWeightUnit(unit)}
                style={{ ...segmentButton(weightUnit === unit), padding: '8px 20px' }}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button
          onClick={handleSave}
          style={{
            width: '100%',
            padding: '14px',
            background: 'var(--color-text-primary)',
            color: 'var(--color-background-primary)',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Save
        </button>
        <button
          onClick={() => onNavigate('home')}
          style={{
            width: '100%',
            padding: '14px',
            background: 'transparent',
            color: 'var(--color-text-secondary)',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '12px',
            fontSize: '16px',
            cursor: 'pointer'
          }}
        >
          Cancel
        </button>
      </div>

    </div>
  )
}