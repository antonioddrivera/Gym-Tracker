import type { UserProfile } from '../types'

export function calculateAge(dateOfBirth: string): number {
  return Math.floor(
    (Date.now() - new Date(dateOfBirth).getTime()) /
    (1000 * 60 * 60 * 24 * 365.25)
  )
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem('userProfile', JSON.stringify(profile))
}

export function loadProfile(): UserProfile | null {
  const saved = localStorage.getItem('userProfile')
  return saved ? JSON.parse(saved) : null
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

export function saveBodyMetrics(entry: BodyMetrics): void {
  const existing = loadAllBodyMetrics()
  existing.push(entry)
  localStorage.setItem('bodyMetrics', JSON.stringify(existing))
}

export function loadAllBodyMetrics(): BodyMetrics[] {
  const saved = localStorage.getItem('bodyMetrics')
  return saved ? JSON.parse(saved) : []
}

export function loadLatestBodyMetrics(): BodyMetrics | null {
  const all = loadAllBodyMetrics()
  if (all.length === 0) return null
  return all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
}