// Clears a username's failed logins and lockout so they can sign in again, without changing the password.
// Run on the server, as the user that owns the database. It uses the gym-tracker service's DB_PATH
// unless DB_PATH is set:
//   npm run unlock-account -- <username>

import './admin-env.ts'  // must come first: finds the service's DB_PATH before db.ts opens the database
import { db, DB_PATH } from './db.ts'
import { clearFailures, lockRemaining } from './auth.ts'

const username = process.argv[2]
if (!username) {
  console.error('Usage: npm run unlock-account -- <username>')
  process.exit(1)
}

console.log(`Database: ${DB_PATH}`)
const row = db.prepare('SELECT failures FROM login_failures WHERE username = ?').get(username) as
  { failures: number } | undefined
if (!row) {
  const exists = db.prepare('SELECT 1 FROM users WHERE username = ?').get(username)
  console.log(exists
    ? `${username} has no failed logins to clear.`
    : `No user named "${username}" and no failed logins for that name. Is DB_PATH the one the service uses?`)
  process.exit(0)
}

const locked = lockRemaining(username)
clearFailures(username)
console.log(`Unlocked ${username}: cleared ${row.failures} failed login${row.failures === 1 ? '' : 's'}`
  + (locked > 0 ? ` and a lock with ${Math.ceil(locked / 60000)} min left.` : '.'))
