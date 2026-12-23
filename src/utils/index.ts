import { api } from '../api'
import type { UserProfile, UserSettings, BodyMetrics, ActiveSession, GymLocation } from '../types'

export function calculateAge(dateOfBirth: string): number {
  return Math.floor(
    (Date.now() - new Date(dateOfBirth).getTime()) /
    (1000 * 60 * 60 * 24 * 365.25)
  )
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await api('PUT', '/profile', profile)
}

export async function loadProfile(): Promise<UserProfile | null> {
  return api<UserProfile | null>('GET', '/profile')
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  await api('PUT', '/settings', settings)
  localStorage.setItem(LOCATIONS_CACHE_KEY, JSON.stringify(settingsLocations(settings)))
}

export async function loadSettings(): Promise<UserSettings | null> {
  return api<UserSettings | null>('GET', '/settings')
}

export const DEFAULT_SETTINGS: UserSettings = {
  weightUnit: 'lbs',
  heightUnit: 'ft',
  theme: 'system',
  restTimerSound: true,
  restTimerVibration: true,
  defaultSets: 3,
  defaultReps: 10,
  dateFormat: 'MM/DD/YYYY'
}

// the user's locations and their machines; a flat machine list saved before locations existed
// becomes one location the user can rename by re-adding it
export function settingsLocations(settings: UserSettings | null): GymLocation[] {
  if (settings?.locations) return settings.locations
  if (settings?.machines?.length) return [{ name: 'My gym', machines: settings.machines }]
  return []
}

// cached on the device so the machine picker still works if the connection drops mid-workout
const LOCATIONS_CACHE_KEY = 'locationCache'

export async function loadLocations(): Promise<GymLocation[]> {
  try {
    const locations = settingsLocations(await loadSettings())
    localStorage.setItem(LOCATIONS_CACHE_KEY, JSON.stringify(locations))
    return locations
  } catch {
    const cached = localStorage.getItem(LOCATIONS_CACHE_KEY)
    return cached ? JSON.parse(cached) : []
  }
}

// add a newly typed location to the saved list so machines can be added to it
export async function rememberLocation(name: string): Promise<void> {
  const settings = await loadSettings()
  const locations = settingsLocations(settings)
  if (locations.some(l => l.name === name)) return
  await saveSettings({
    ...DEFAULT_SETTINGS,
    ...settings,
    machines: undefined,
    locations: [...locations, { name, machines: [] }]
  })
}

// workout dates are stored as YYYY-MM-DD; build the date locally so it doesn't shift a day in US time zones
export function formatWorkoutDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export function heightToFeetInches(totalInches: number): { feet: number, inches: number } {
  return {
    feet: Math.floor(totalInches / 12),
    inches: totalInches % 12
  }
}

export function feetInchesToHeight(feet: number, inches: number): number {
  return (feet * 12) + inches
}

export async function saveBodyMetrics(entry: Omit<BodyMetrics, 'id'>): Promise<BodyMetrics> {
  return api<BodyMetrics>('POST', '/body-metrics', entry)
}

// newest first
export async function loadAllBodyMetrics(): Promise<BodyMetrics[]> {
  return api<BodyMetrics[]>('GET', '/body-metrics')
}

export async function loadLatestBodyMetrics(): Promise<BodyMetrics | null> {
  const all = await loadAllBodyMetrics()
  return all[0] ?? null
}

export function saveActiveSession(session: ActiveSession): void {
  localStorage.setItem('activeSession', JSON.stringify(session))
}

export function loadActiveSession(): ActiveSession | null {
  const saved = localStorage.getItem('activeSession')
  return saved ? JSON.parse(saved) : null
}

export function clearActiveSession(): void {
  localStorage.removeItem('activeSession')
}

// elapsed time as mm:ss, or h:mm:ss once past an hour
export function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
