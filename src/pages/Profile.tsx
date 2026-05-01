import { useState } from 'react'
import type { AppView, UserProfile } from '../types'
import { saveProfile, loadProfile, calculateAge } from '../utils'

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

export default function Profile({ onNavigate }: ProfileProps) {
  const existing = loadProfile()

  const parseDOB = (dob: string) => {
    if (!dob) return { year: null, month: null, day: null }
    const [y, m, d] = dob.split('-').map(Number)
    return { year: y, month: m, day: d }
  }

  const { year: savedYear, month: savedMonth, day: savedDay } = parseDOB(existing?.dateOfBirth ?? '')

  const [name, setName] = useState(existing?.name ?? '')
  const [sex, setSex] = useState<'male' | 'female' | 'other'>(existing?.sex ?? 'male')
  const [birthYear, setBirthYear] = useState<number | null>(savedYear)
  const [birthMonth, setBirthMonth] = useState<number | null>(savedMonth)
  const [birthDay, setBirthDay] = useState<number | null>(savedDay)
  const [height, setHeight] = useState<number | null>(existing?.height ?? null)
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>(existing?.heightUnit ?? 'ft')

  const dateOfBirth = birthYear && birthMonth && birthDay
    ? `${birthYear}-${String(birthMonth).padStart(2, '0')}-${String(birthDay).padStart(2, '0')}`
    : ''

  const age = dateOfBirth ? calculateAge(dateOfBirth) : null

  const handleSave = () => {
    const profile: UserProfile = {
      id: existing?.id ?? Date.now(),
      name,
      sex,
      dateOfBirth,
      height: height ?? 0,
      heightUnit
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
        justifyContent: 'center',
        position: 'relative',
        paddingTop: '8px'
      }}>
        <h1 style={{
          fontSize: '18px',
          fontWeight: '500',
          margin: '0',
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
            Date of Birth {age !== null && (
              <span style={{ color: 'var(--color-text-tertiary)' }}>— {age} years old</span>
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
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              style={{ ...inputStyle, flex: 1 }}
              type="number"
              placeholder={heightUnit === 'cm' ? 'e.g. 178' : 'e.g. 71'}
              value={height ?? ''}
              onChange={e => setHeight(Number(e.target.value))}
            />
            <div style={{ ...segmentContainerStyle, width: 'auto' }}>
              {(['ft', 'cm'] as const).map(unit => (
                <button
                  key={unit}
                  onClick={() => setHeightUnit(unit)}
                  style={{ ...segmentButton(heightUnit === unit), padding: '8px 16px' }}
                >
                  {unit}
                </button>
              ))}
            </div>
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