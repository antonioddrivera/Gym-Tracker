import type { UserProfile } from '../types'

export function calculateAge(dateOfBirth: string): number {
  return Math.floor(
    (Date.now() - new Date(dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 356.25)
  )
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem('userProfile', JSON.stringify(profile))
}

export function loadProfile(): UserProfile | null {
  const saved = localStorage.getItem('userProfile')
  return saved ? JSON.parse(saved) : null
}