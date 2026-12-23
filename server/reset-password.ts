// Sets a new password for a user, logs them out everywhere and clears any login lockout.
// Run on the server, as the user that owns the database. It uses the gym-tracker service's DB_PATH
// unless DB_PATH is set:
//   npm run reset-password -- <username>

import './admin-env.ts'  // must come first: finds the service's DB_PATH before db.ts opens the database
import { db, DB_PATH } from './db.ts'
import { hashPassword, clearFailures } from './auth.ts'

// reads a line without showing what is typed; falls back to a plain line when input is piped in
function readHidden(question: string): Promise<string> {
  process.stdout.write(question)
  const stdin = process.stdin
  if (!stdin.isTTY) {
    return new Promise(resolve => {
      let data = ''
      stdin.setEncoding('utf8')
      stdin.on('data', chunk => { data += chunk })
      stdin.on('end', () => resolve(data.split('\n')[0].replace(/\r$/, '')))
    })
  }
  return new Promise(resolve => {
    let value = ''
    stdin.setRawMode(true)
    stdin.setEncoding('utf8')
    stdin.resume()
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          stdin.setRawMode(false)
          stdin.pause()
          stdin.off('data', onData)
          process.stdout.write('\n')
          resolve(value)
          return
        }
        if (ch === '\u0003') {  // Ctrl+C
          process.stdout.write('\n')
          process.exit(130)
        }
        if (ch === '\u007f' || ch === '\b') value = value.slice(0, -1)
        else value += ch
      }
    }
    stdin.on('data', onData)
  })
}

const username = process.argv[2]
if (!username) {
  console.error('Usage: npm run reset-password -- <username>')
  process.exit(1)
}

console.log(`Database: ${DB_PATH}`)
const user = db.prepare('SELECT id, username FROM users WHERE username = ?').get(username) as
  { id: number, username: string } | undefined
if (!user) {
  console.error(`No user named "${username}" in this database. Is DB_PATH the one the service uses?`)
  process.exit(1)
}

const password = await readHidden(`New password for ${user.username}: `)
if (password.length < 6) {
  console.error('Password must be at least 6 characters. Nothing was changed.')
  process.exit(1)
}
if (process.stdin.isTTY && await readHidden('Repeat it: ') !== password) {
  console.error("The passwords don't match. Nothing was changed.")
  process.exit(1)
}

db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), user.id)
db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id)
clearFailures(user.username)
console.log(`Password reset for ${user.username}. They have been logged out on every device.`)
