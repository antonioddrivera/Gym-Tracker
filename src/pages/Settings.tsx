import { useEffect, useState } from 'react'
import type { AppView, UserSettings } from '../types'
import { loadSettings, saveSettings } from '../utils'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import SegmentedControl from '../components/SegmentedControl'
import FormSection from '../components/FormSection'
import SectionHeader from '../components/SectionHeader'
import PrimaryButton from '../components/PrimaryButton'
import SecondaryButton from '../components/SecondaryButton'
import Toggle from '../components/Toggle'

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
    loadSettings().then(s => {
      if (!s) return
      setWeightUnit(s.weightUnit)
      setHeightUnit(s.heightUnit)
      setTheme(s.theme)
      setDefaultRestTimer(s.defaultRestTimer ?? null)
      setRestTimerSound(s.restTimerSound)
      setRestTimerVibration(s.restTimerVibration)
      setDefaultSets(s.defaultSets)
      setDefaultReps(s.defaultReps)
      setDateFormat(s.dateFormat)
    }).catch(err => console.error('Failed to load settings', err))
  }, [])

  const handleSave = async () => {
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
    try {
      await saveSettings(settings)
      onNavigate('home')
    } catch (err) {
      console.error('Failed to save settings', err)
    }
  }

  const restTimerOptions = [30, 45, 60, 90, 120, 180, 240, 300]

  return (
    <Screen>
      <PageHeader
        title="Settings"
        onBack={() => onNavigate('home')}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', flex: 1 }}>

        {/* Units */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SectionHeader>Units</SectionHeader>

          <FormSection label="Weight">
            <SegmentedControl
              options={['lbs', 'kg'] as const}
              value={weightUnit}
              onChange={setWeightUnit}
            />
          </FormSection>

          <FormSection label="Height">
            <SegmentedControl
              options={['ft', 'cm'] as const}
              value={heightUnit}
              onChange={setHeightUnit}
            />
          </FormSection>

          <FormSection label="Date Format">
            <SegmentedControl
              options={['MM/DD/YYYY', 'DD/MM/YYYY'] as const}
              value={dateFormat}
              onChange={setDateFormat}
            />
          </FormSection>
        </div>

        {/* Appearance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SectionHeader>Appearance</SectionHeader>

          <FormSection label="Theme">
            <SegmentedControl
              options={['light', 'dark', 'system'] as const}
              value={theme}
              onChange={setTheme}
              format={t => t.charAt(0).toUpperCase() + t.slice(1)}
            />
          </FormSection>
        </div>

        {/* Workout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SectionHeader>Workout</SectionHeader>

          <FormSection label="Default Rest Timer">
            <div style={{
              display: 'flex',
              background: 'var(--color-background-secondary)',
              borderRadius: '8px',
              padding: '3px',
              gap: '2px'
            }}>
              <button
                onClick={() => setDefaultRestTimer(null)}
                style={{
                  flex: 1,
                  background: defaultRestTimer === null ? 'var(--color-background-primary)' : 'transparent',
                  border: defaultRestTimer === null ? '0.5px solid var(--color-border-tertiary)' : 'none',
                  borderRadius: '6px',
                  padding: '8px 4px',
                  fontSize: '13px',
                  fontWeight: defaultRestTimer === null ? '500' : '400',
                  color: defaultRestTimer === null ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  cursor: 'pointer'
                }}
              >
                Off
              </button>
              {restTimerOptions.map(s => (
                <button
                  key={s}
                  onClick={() => setDefaultRestTimer(s)}
                  style={{
                    flex: 1,
                    background: defaultRestTimer === s ? 'var(--color-background-primary)' : 'transparent',
                    border: defaultRestTimer === s ? '0.5px solid var(--color-border-tertiary)' : 'none',
                    borderRadius: '6px',
                    padding: '8px 4px',
                    fontSize: '13px',
                    fontWeight: defaultRestTimer === s ? '500' : '400',
                    color: defaultRestTimer === s ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                    cursor: 'pointer'
                  }}
                >
                  {s < 60 ? `${s}s` : `${s / 60}m`}
                </button>
              ))}
            </div>
          </FormSection>

          <FormSection label="Default Sets">
            <SegmentedControl
              options={[2, 3, 4, 5] as const}
              value={defaultSets}
              onChange={setDefaultSets}
              format={n => String(n)}
            />
          </FormSection>

          <FormSection label="Default Reps">
            <SegmentedControl
              options={[5, 8, 10, 12, 15] as const}
              value={defaultReps}
              onChange={setDefaultReps}
              format={n => String(n)}
            />
          </FormSection>

          <div>
            <Toggle
              label="Rest Timer Sound"
              value={restTimerSound}
              onChange={setRestTimerSound}
            />
            <Toggle
              label="Rest Timer Vibration"
              value={restTimerVibration}
              onChange={setRestTimerVibration}
              isLast
            />
          </div>
        </div>

      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <PrimaryButton onClick={handleSave}>Save</PrimaryButton>
        <SecondaryButton onClick={() => onNavigate('home')}>Cancel</SecondaryButton>
      </div>

    </Screen>
  )
}