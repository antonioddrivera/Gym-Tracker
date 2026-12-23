import { useState } from 'react'
import { login, register, type User } from '../api'
import Screen from '../components/Screen'
import FormSection from '../components/FormSection'
import PrimaryButton from '../components/PrimaryButton'

interface LoginProps {
  onLoggedIn: (user: User) => void
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  fontSize: '15px',
  background: 'var(--color-background-secondary)',
  border: '1px solid var(--color-border-tertiary)',
  borderRadius: '10px',
  color: 'var(--color-text-primary)',
  boxSizing: 'border-box' as const,
  outline: 'none'
}

export default function Login({ onLoggedIn }: LoginProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy || !username || !password) return
    setBusy(true)
    setError(null)
    try {
      const user = mode === 'login'
        ? await login(username, password)
        : await register(username, password)
      onLoggedIn(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setBusy(false)
    }
  }

  return (
    <Screen>
      <div style={{ marginTop: '15vh' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '500', margin: 0, color: 'var(--color-text-primary)' }}>
          Gym Tracker
        </h1>
        <p style={{ fontSize: '15px', color: 'var(--color-text-secondary)', margin: '6px 0 0' }}>
          {mode === 'login' ? 'Log in to your account' : 'Create an account'}
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <FormSection label="Username" htmlFor="username">
          <input
            id="username"
            name="username"
            style={inputStyle}
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </FormSection>

        <FormSection label="Password" htmlFor="password">
          <input
            id="password"
            name="password"
            style={inputStyle}
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </FormSection>

        {error && (
          <p style={{ fontSize: '14px', color: '#f44336', margin: 0 }}>{error}</p>
        )}

        <PrimaryButton type="submit" disabled={busy}>
          {mode === 'login' ? 'Log In' : 'Create Account'}
        </PrimaryButton>
      </form>

      <button
        onClick={() => {
          setMode(m => m === 'login' ? 'register' : 'login')
          setError(null)
        }}
        style={{
          background: 'none',
          border: 'none',
          fontSize: '14px',
          color: 'var(--color-text-secondary)',
          cursor: 'pointer',
          padding: 0
        }}
      >
        {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'}
      </button>
    </Screen>
  )
}
