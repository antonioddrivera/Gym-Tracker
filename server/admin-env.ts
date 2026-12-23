// For the admin commands: when DB_PATH isn't set, use the one the gym-tracker service runs with, so the
// command changes the live database without the admin typing its path. Import this before db.ts.

import { execFileSync } from 'node:child_process'

if (!process.env.DB_PATH) {
  try {
    const environment = execFileSync(
      'systemctl', ['show', 'gym-tracker', '--property=Environment', '--value'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    )
    const match = environment.match(/(?:^|\s)DB_PATH=(\S+)/)
    if (match) process.env.DB_PATH = match[1]
  } catch {
    // no systemd or no such service (e.g. a dev machine): db.ts falls back to data/gym.db
  }
}
