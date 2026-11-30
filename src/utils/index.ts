import { api } from '../api'
import type { UserProfile, UserSettings, BodyMetrics, ActiveSession } from '../types'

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
}

export async function loadSettings(): Promise<UserSettings | null> {
  return api<UserSettings | null>('GET', '/settings')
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
