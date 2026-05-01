import { useState, useEffect } from 'react'
import type { AppView, Workout } from '../types'

interface HomeScreenProps {
  onNavigate: (view: AppView) => void
  onStartWorkout: (workout: Workout) => void
}

const splits = ['Push', 'Pull', 'Legs', 'Upper', 'Lower']

export default function HomeScreen({ onNavigate, onStartWorkout }: HomeScreenProps) {
  const [selectedSplit, setSelectedSplit] = useState('Push')
  const [now, setNow] = useState(new Date())
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleStart = () => {
    const newWorkout: Workout = {
      id: Date.now(),
      date: now.toISOString().split('T')[0],
      label: selectedSplit,
      volume: 0,
      exercises: []
    }
    onStartWorkout(newWorkout)
    onNavigate('current-workout')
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

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      minHeight: '100dvh',
      padding: '24px',
      position: 'relative',
      boxSizing: 'border-box'
    }}>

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
          onClick={() => onNavigate('history')}
          style={{
            background: 'none',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '8px',
            padding: '6px 14px',
            fontSize: '14px',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer'
          }}
        >
          History
        </button>

        <button
          onClick={() => onNavigate('settings')}
          style={{
            background: 'none',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: '8px',
            padding: '6px 10px',
            fontSize: '18px',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer'
          }}
        >
          ⚙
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
                  ? '0.5px solid var(--color-border-tertiary)'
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

        {/* Go button */}
        <button
          onClick={handleStart}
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
          Start {selectedSplit} Day
        </button>
      </div>
    </div>
  )
}