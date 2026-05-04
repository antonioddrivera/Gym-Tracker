import { useEffect, useState } from 'react'
import type { AppView, UserSettings } from '../types'
import { ChevronLeft } from 'lucide-react'

interface SettingsProps {
  onNavigate: (view: AppView) => void
}

export default function Settings({ onNavigate }: SettingsProps) {
  const [weightUnit, setWeightUnit] = useState<'lbs' | 'kg'>('lbs')
  const [heightUnit, setHeightUnit] = useState<'ft' | 'cm'>('ft')
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system')
  const [defaultRestTimer, setDefaultRestTimer] = useState<number | null>(null)
  const [restTimerSound, setRestTimerSound] = useState<boolean>(true)
  const [restTimerVibration, setRestTimerVibration] = useState<boolean>(true)
  const [defaultSets, setDefaultSets] = useState<number>(3)
  const [defaultReps, setDefaultReps] = useState<number>(10)
  const [dateFormat, setDateFormat] = useState<'MM/DD/YYYY' | 'DD/MM/YYYY'>('MM/DD/YYYY')

  useEffect(() => {
    const saved = localStorage.getItem('userSettings')
    if (!saved) return
    const s: UserSettings = JSON.parse(saved)
    setWeightUnit(s.weightUnit)
    setHeightUnit(s.heightUnit)
    setTheme(s.theme)
    setDefaultRestTimer(s.defaultRestTimer ?? null)
    setRestTimerSound(s.restTimerSound)
    setRestTimerVibration(s.restTimerVibration)
    setDefaultSets(s.defaultSets)
    setDefaultReps(s.defaultReps)
    setDateFormat(s.dateFormat)
  }, [])

  const handleSave = () => {
    const settings: UserSettings = {
      weightUnit,
      heightUnit,
      theme,
      defaultRestTimer: defaultRestTimer ?? undefined,
      restTimerSound,
      restTimerVibration,
      defaultSets,
      defaultReps,
      dateFormat
    }
    localStorage.setItem('userSettings', JSON.stringify(settings))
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

  const sectionHeaderStyle = {
    fontSize: '11px',
    color: 'var(--color-text-tertiary)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
    marginBottom: '4px'
  }

  const segmentContainerStyle = {
    display: 'flex',
    background: 'var(--color-background-secondary)',
    borderRadius: '8px',
    padding: '3px',
    gap: '2px'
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

  const rowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 0',
    borderBottom: '0.5px solid var(--color-border-tertiary)'
  }

  const toggleStyle = (active: boolean) => ({
    width: '44px',
    height: '26px',
    borderRadius: '13px',
    background: active ? 'var(--color-text-primary)' : 'var(--color-background-secondary)',
    border: '0.5px solid var(--color-border-tertiary)',
    cursor: 'pointer',
    position: 'relative' as const,
    transition: 'background 0.2s ease',
    flexShrink: 0
  })

  const toggleKnobStyle = (active: boolean) => ({
    position: 'absolute' as const,
    top: '3px',
    left: active ? '21px' : '3px',
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    background: active ? 'var(--color-background-primary)' : 'var(--color-text-secondary)',
    transition: 'left 0.2s ease'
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
          Settings
        </h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', flex: 1 }}>

        {/* Units */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={sectionHeaderStyle}>Units</p>

          <div style={sectionStyle}>
            <label style={labelStyle}>Weight</label>
            <div style={segmentContainerStyle}>
              {(['lbs', 'kg'] as const).map(u => (
                <button key={u} onClick={() => setWeightUnit(u)} style={segmentButton(weightUnit === u)}>
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div style={sectionStyle}>
            <label style={labelStyle}>Height</label>
            <div style={segmentContainerStyle}>
              {(['ft', 'cm'] as const).map(u => (
                <button key={u} onClick={() => setHeightUnit(u)} style={segmentButton(heightUnit === u)}>
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div style={sectionStyle}>
            <label style={labelStyle}>Date Format</label>
            <div style={segmentContainerStyle}>
              {(['MM/DD/YYYY', 'DD/MM/YYYY'] as const).map(f => (
                <button key={f} onClick={() => setDateFormat(f)} style={segmentButton(dateFormat === f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={sectionHeaderStyle}>Appearance</p>
          <div style={sectionStyle}>
            <label style={labelStyle}>Theme</label>
            <div style={segmentContainerStyle}>
              {(['light', 'dark', 'system'] as const).map(t => (
                <button key={t} onClick={() => setTheme(t)} style={segmentButton(theme === t)}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Workout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={sectionHeaderStyle}>Workout</p>

          <div style={sectionStyle}>
            <label style={labelStyle}>Default Rest Timer</label>
            <div style={segmentContainerStyle}>
              <button
                onClick={() => setDefaultRestTimer(null)}
                style={segmentButton(defaultRestTimer === null)}
              >
                Off
              </button>
              {[30, 45, 60, 90, 120, 180, 240, 300].map(s => (
                <button
                  key={s}
                  onClick={() => setDefaultRestTimer(s)}
                  style={segmentButton(defaultRestTimer === s)}
                >
                  {s < 60 ? `${s}s` : `${s / 60}m`}
                </button>
              ))}
            </div>
          </div>

          <div style={sectionStyle}>
            <label style={labelStyle}>Default Sets</label>
            <div style={segmentContainerStyle}>
              {[2, 3, 4, 5].map(n => (
                <button key={n} onClick={() => setDefaultSets(n)} style={segmentButton(defaultSets === n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div style={sectionStyle}>
            <label style={labelStyle}>Default Reps</label>
            <div style={segmentContainerStyle}>
              {[5, 8, 10, 12, 15].map(n => (
                <button key={n} onClick={() => setDefaultReps(n)} style={segmentButton(defaultReps === n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={rowStyle}>
              <span style={{ fontSize: '15px', color: 'var(--color-text-primary)' }}>Rest Timer Sound</span>
              <div style={toggleStyle(restTimerSound)} onClick={() => setRestTimerSound(v => !v)}>
                <div style={toggleKnobStyle(restTimerSound)} />
              </div>
            </div>
            <div style={{ ...rowStyle, borderBottom: 'none' }}>
              <span style={{ fontSize: '15px', color: 'var(--color-text-primary)' }}>Rest Timer Vibration</span>
              <div style={toggleStyle(restTimerVibration)} onClick={() => setRestTimerVibration(v => !v)}>
                <div style={toggleKnobStyle(restTimerVibration)} />
              </div>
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