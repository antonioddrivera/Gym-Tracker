import { useState, useEffect } from 'react'
import type { AppView, Workout } from '../types'
import { formatWorkoutDate, loadLocations, rememberLocation } from '../utils'
import { Menu, UserRound, History, Weight, BarChart2, Settings, LogOut } from 'lucide-react'

interface HomeScreenProps {
  onNavigate: (view: AppView) => void
  onStartWorkout: (workout: Workout) => void
  username: string
  onLogout: () => void
  workouts: Workout[]  // newest first
}

const splits = ['Push', 'Pull', 'Legs', 'Upper', 'Lower']

export default function HomeScreen({ onNavigate, onStartWorkout, username, onLogout, workouts }: HomeScreenProps) {
  const lastWorkout = workouts[0] ?? null
  const [selectedSplit, setSelectedSplit] = useState('Push')
  const [now, setNow] = useState(new Date())
  const [menuOpen, setMenuOpen] = useState(false)
  const lastOfSplit = workouts.find(w => w.workoutSplit === selectedSplit) ?? null
  // where this workout happens; starts as the last workout's location, so it rarely needs changing
  const [location, setLocation] = useState<string | null>(null)
  const [savedLocations, setSavedLocations] = useState<string[]>([])
  const locationValue = location ?? lastWorkout?.location ?? ''
  const knownLocations = [...new Set([
    ...savedLocations,
    ...workouts.map(w => w.location).filter((l): l is string => !!l)
  ])]

  useEffect(() => {
    loadLocations().then(locations => setSavedLocations(locations.map(l => l.name)))
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // the workout only lives on this device until it's finished, so starting works even offline
  const handleStart = () => {
    const chosenLocation = locationValue.trim() || null
    if (chosenLocation && !savedLocations.includes(chosenLocation)) {
      rememberLocation(chosenLocation).catch(() => {})  // only so machines can be added to it later
    }
    onStartWorkout({
      date: now.toISOString().split('T')[0],
      label: selectedSplit,
      workoutSplit: selectedSplit,
      duration: 0,
      totalVolume: 0,
      location: chosenLocation
    })
  }

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  })

  const menuItems = [
    { label: 'Profile', view: 'profile' as AppView, icon: <UserRound size={18} /> },
    { label: 'History', view: 'history' as AppView, icon: <History size={18} /> },
    { label: 'Log Weight', view: 'weight-checkin' as AppView, icon: <Weight size={18} /> },
    { label: 'Body Metrics', view: 'body-metrics' as AppView, icon: <BarChart2 size={18} /> },
    { label: 'Settings', view: 'settings' as AppView, icon: <Settings size={18} /> }
  ]

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      minHeight: '100dvh',
      padding: '24px',
      position: 'relative',
      boxSizing: 'border-box',
      overflow: 'hidden'
    }}>

      {/* Backdrop */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: 40
          }}
        />
      )}

      {/* Side drawer */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: '260px',
        background: 'var(--color-background-primary)',
        borderRight: '1px solid var(--color-border-tertiary)',
        zIndex: 50,
        transform: menuOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease',
        display: 'flex',
        flexDirection: 'column',
        padding: '48px 24px 32px',
        boxSizing: 'border-box',
        gap: '8px'
      }}>
        <p style={{
          fontSize: '12px',
          color: 'var(--color-text-tertiary)',
          margin: '0 0 8px',
          textTransform: 'uppercase',
          letterSpacing: '0.08em'
        }}>
          Menu
        </p>

        {menuItems.map(item => (
          <button
            key={item.view}
            onClick={() => {
              setMenuOpen(false)
              onNavigate(item.view)
            }}
            style={{
              background: 'none',
              border: 'none',
              textAlign: 'left',
              padding: '12px 16px',
              fontSize: '16px',
              color: 'var(--color-text-primary)',
              borderRadius: '10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-background-secondary)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'none')}
          >
            {item.icon}
            {item.label}
          </button>
        ))}

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <p style={{ fontSize: '13px', color: 'var(--color-text-tertiary)', margin: '0 16px' }}>
            Signed in as {username}
          </p>
          <button
            onClick={() => {
              setMenuOpen(false)
              onLogout()
            }}
            style={{
              background: 'none',
              border: 'none',
              textAlign: 'left',
              padding: '12px 16px',
              fontSize: '16px',
              color: 'var(--color-text-secondary)',
              borderRadius: '10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </div>

      {/* Top bar */}
      <div style={{
        position: 'absolute',
        top: '24px',
        left: '24px',
        right: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <button
          onClick={() => setMenuOpen(true)}
          style={{
            background: 'var(--color-background-secondary)',
            border: '1px solid var(--color-border-tertiary)',
            borderRadius: '8px',
            padding: '10px 12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 0
          }}
        >
          <Menu size={22} color="var(--color-text-secondary)" strokeWidth={2} />
        </button>
      </div>

      {/* Date and time */}
      <div style={{
        marginTop: '80px',
        textAlign: 'center'
      }}>
        <p style={{
          fontSize: '14px',
          color: 'var(--color-text-secondary)',
          margin: '0'
        }}>
          {formattedDate}
        </p>
        <p style={{
          fontSize: '32px',
          fontWeight: '500',
          color: 'var(--color-text-primary)',
          margin: '4px 0 0'
        }}>
          {formattedTime}
        </p>
      </div>

      {/* Center content */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        gap: '24px'
      }}>
        {lastWorkout && (
          <button
            onClick={() => onNavigate('history')}
            style={{
              width: '100%',
              padding: '14px 16px',
              background: 'var(--color-background-secondary)',
              border: '1px solid var(--color-border-tertiary)',
              borderRadius: '12px',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              textAlign: 'left'
            }}
          >
            <span style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                Last workout · {formatWorkoutDate(lastWorkout.date)}
              </span>
              <span style={{ fontSize: '17px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
                {lastWorkout.workoutSplit}
              </span>
            </span>
            {lastWorkout.totalVolume > 0 && (
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>Total volume</span>
                <span style={{ fontSize: '17px', fontWeight: '500', color: 'var(--color-text-primary)' }}>
                  {lastWorkout.totalVolume.toLocaleString()} lbs
                </span>
              </span>
            )}
          </button>
        )}

        <p style={{
          fontSize: '13px',
          color: 'var(--color-text-secondary)',
          margin: '0'
        }}>
          Select split
        </p>

        {/* Segmented control */}
        <div style={{
          display: 'flex',
          background: 'var(--color-background-secondary)',
          borderRadius: '8px',
          padding: '3px',
          gap: '2px',
          width: '100%'
        }}>
          {splits.map(split => (
            <button
              key={split}
              onClick={() => setSelectedSplit(split)}
              style={{
                flex: 1,
                background: selectedSplit === split
                  ? 'var(--color-background-primary)'
                  : 'transparent',
                border: selectedSplit === split
                  ? '1px solid var(--color-border-tertiary)'
                  : 'none',
                borderRadius: '6px',
                padding: '8px 4px',
                fontSize: '13px',
                fontWeight: selectedSplit === split ? '500' : '400',
                color: selectedSplit === split
                  ? 'var(--color-text-primary)'
                  : 'var(--color-text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {split}
            </button>
          ))}
        </div>

        <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', margin: 0 }}>
          {lastOfSplit
            ? `Last ${selectedSplit} day · ${formatWorkoutDate(lastOfSplit.date)}${lastOfSplit.totalVolume > 0 ? ` · ${lastOfSplit.totalVolume.toLocaleString()} lbs` : ''}`
            : `No ${selectedSplit} workouts yet`}
        </p>

        {/* Location: type a new one or pick a previous one */}
        <input
          type="text"
          aria-label="Location"
          placeholder="Location (optional)"
          value={locationValue}
          maxLength={50}
          onChange={e => setLocation(e.target.value)}
          style={{
            width: '100%',
            padding: '12px 14px',
            fontSize: '15px',
            background: 'var(--color-background-primary)',
            border: '1px solid var(--color-border-tertiary)',
            borderRadius: '10px',
            color: 'var(--color-text-primary)',
            boxSizing: 'border-box',
            outline: 'none'
          }}
        />
        {knownLocations.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', width: '100%', marginTop: '-4px' }}>
            {knownLocations.map(l => (
              <button
                key={l}
                onClick={() => setLocation(l === locationValue ? '' : l)}  // tap again to clear
                style={{
                  fontSize: '13px',
                  padding: '6px 10px',
                  borderRadius: '999px',
                  cursor: 'pointer',
                  border: '1px solid var(--color-border-tertiary)',
                  background: l === locationValue ? 'var(--color-text-primary)' : 'var(--color-background-secondary)',
                  color: l === locationValue ? 'var(--color-text-on-primary)' : 'var(--color-text-secondary)'
                }}
              >
                {l}
              </button>
            ))}
          </div>
        )}

        {/* Go button */}
        <button
          onClick={handleStart}
          style={{
            width: '100%',
            padding: '14px',
            background: 'var(--color-text-primary)',
            color: 'var(--color-text-on-primary)',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          Start {selectedSplit} Day
        </button>
      </div>
    </div>
  )
}