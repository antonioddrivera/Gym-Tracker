import { useEffect, useState } from 'react'
import type { UserSettings, GymLocation } from '../types'
import { loadSettings, saveSettings, settingsLocations } from '../utils'
import Screen from '../components/Screen'
import PageHeader from '../components/PageHeader'
import SegmentedControl from '../components/SegmentedControl'
import FormSection from '../components/FormSection'
import SectionHeader from '../components/SectionHeader'
import PrimaryButton from '../components/PrimaryButton'
import SecondaryButton from '../components/SecondaryButton'
import Toggle from '../components/Toggle'
import { X } from 'lucide-react'

interface SettingsProps {
  onClose: () => void  // back to wherever settings was opened from
}

const inputStyle = {
  flex: 1,
  padding: '12px 14px',
  fontSize: '15px',
  background: 'var(--color-background-primary)',
  border: '1px solid var(--color-border-tertiary)',
  borderRadius: '10px',
  color: 'var(--color-text-primary)',
  outline: 'none',
  minWidth: 0
}

const addButtonStyle = {
  padding: '0 18px',
  fontSize: '15px',
  fontWeight: '500',
  background: 'var(--color-background-primary)',
  border: '1px solid var(--color-border-tertiary)',
  borderRadius: '10px',
  color: 'var(--color-text-primary)',
  cursor: 'pointer'
}

const removeButtonStyle = {
  background: 'none',
  border: 'none',
  padding: '4px',
  cursor: 'pointer',
  color: 'var(--color-text-tertiary)',
  display: 'flex'
}

export default function Settings({ onClose }: SettingsProps) {
  const [weightUnit, setWeightUnit] = useState<'lbs' | 'kg'>('lbs')
  const [heightUnit, setHeightUnit] = useState<'ft' | 'cm'>('ft')
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system')
  const [defaultRestTimer, setDefaultRestTimer] = useState<number | null>(null)
  const [restTimerSound, setRestTimerSound] = useState<boolean>(true)
  const [restTimerVibration, setRestTimerVibration] = useState<boolean>(true)
  const [defaultSets, setDefaultSets] = useState<number>(3)
  const [defaultReps, setDefaultReps] = useState<number>(10)
  const [dateFormat, setDateFormat] = useState<'MM/DD/YYYY' | 'DD/MM/YYYY'>('MM/DD/YYYY')
  const [locations, setLocations] = useState<GymLocation[]>([])
  const [newLocation, setNewLocation] = useState('')
  const [newMachines, setNewMachines] = useState<Record<string, string>>({})  // typed name per location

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
      setLocations(settingsLocations(s))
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
      dateFormat,
      locations
    }
    try {
      await saveSettings(settings)
      onClose()
    } catch (err) {
      console.error('Failed to save settings', err)
    }
  }

  const handleAddLocation = () => {
    const name = newLocation.trim()
    if (!name || locations.some(l => l.name === name)) return
    setLocations([...locations, { name, machines: [] }])
    setNewLocation('')
  }

  const handleAddMachine = (location: string) => {
    const name = (newMachines[location] ?? '').trim()
    const current = locations.find(l => l.name === location)
    if (!name || !current || current.machines.includes(name)) return
    setLocations(locations.map(l => l.name === location ? { ...l, machines: [...l.machines, name] } : l))
    setNewMachines({ ...newMachines, [location]: '' })
  }

  const handleRemoveMachine = (location: string, machine: string) => {
    setLocations(locations.map(l => l.name === location ? { ...l, machines: l.machines.filter(m => m !== machine) } : l))
  }

  const restTimerOptions = [30, 45, 60, 90, 120, 180, 240, 300]

  return (
    <Screen>
      <PageHeader
        title="Settings"
        onBack={() => onClose()}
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
                  border: defaultRestTimer === null ? '1px solid var(--color-border-tertiary)' : 'none',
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
                    border: defaultRestTimer === s ? '1px solid var(--color-border-tertiary)' : 'none',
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

        {/* Locations and their machines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <SectionHeader>Locations &amp; Machines</SectionHeader>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
            Add the gyms you train at and, for each, any machines or cable stacks whose weights feel
            different. Pick a location when starting a workout and a machine when logging an exercise;
            the suggested weight comes from the last time you used that machine there. Removing a name
            keeps its history.
          </p>

          {locations.map(location => (
            <div key={location.name} style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              padding: '12px',
              background: 'var(--color-background-secondary)',
              borderRadius: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ flex: 1, fontSize: '15px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
                  {location.name}
                </span>
                <button
                  aria-label={`Remove ${location.name}`}
                  onClick={() => setLocations(locations.filter(l => l.name !== location.name))}
                  style={removeButtonStyle}
                >
                  <X size={18} />
                </button>
              </div>

              {location.machines.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {location.machines.map(m => (
                    <span key={m} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '2px',
                      fontSize: '13px',
                      padding: '2px 2px 2px 10px',
                      background: 'var(--color-background-primary)',
                      border: '1px solid var(--color-border-tertiary)',
                      borderRadius: '999px',
                      color: 'var(--color-text-primary)'
                    }}>
                      {m}
                      <button
                        aria-label={`Remove ${m} from ${location.name}`}
                        onClick={() => handleRemoveMachine(location.name, m)}
                        style={removeButtonStyle}
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Add machine, e.g. Cable 1"
                  value={newMachines[location.name] ?? ''}
                  maxLength={50}
                  onChange={e => setNewMachines({ ...newMachines, [location.name]: e.target.value })}
                  onKeyDown={e => { if (e.key === 'Enter') handleAddMachine(location.name) }}
                  style={inputStyle}
                />
                <button
                  onClick={() => handleAddMachine(location.name)}
                  disabled={!(newMachines[location.name] ?? '').trim()}
                  style={addButtonStyle}
                >
                  Add
                </button>
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              placeholder="Add location, e.g. Downtown Gym"
              value={newLocation}
              maxLength={50}
              onChange={e => setNewLocation(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddLocation() }}
              style={inputStyle}
            />
            <button onClick={handleAddLocation} disabled={!newLocation.trim()} style={addButtonStyle}>
              Add
            </button>
          </div>
        </div>

      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <PrimaryButton onClick={handleSave}>Save</PrimaryButton>
        <SecondaryButton onClick={() => onClose()}>Cancel</SecondaryButton>
      </div>

    </Screen>
  )
}