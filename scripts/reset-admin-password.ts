/**
 * Reset a staff login's password when nobody can sign in to the admin.
 *
 *   read -s NEW_PASSWORD; set -x NEW_PASSWORD   (fish: type the password, nothing is echoed)
 *   DATABASE_URI="postgres://…" npx payload run scripts/reset-admin-password.ts
 *
 * Without USERNAME it lists the logins and resets the first admin. Runs against
 * whatever database DATABASE_URI (or local milano.db) points at.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const password = process.env.NEW_PASSWORD
if (!password || password.length < 8) {
  console.error('Set NEW_PASSWORD (at least 8 characters) first.')
  process.exit(1)
}

// Never let this one-off script alter tables: with NODE_ENV unset Payload would push the
// dev schema, which can drop production-only columns such as media.cloudinaryPublicId.
process.env.PAYLOAD_MIGRATING = 'true'
const payload = await getPayload({ config })
const users = await payload.find({ collection: 'users', limit: 100, depth: 0, overrideAccess: true })
console.log('Logins:', users.docs.map((u) => `${u.username ?? u.email} (${u.role})`).join(', '))

const wanted = process.env.USERNAME_TO_RESET
const user = wanted
  ? users.docs.find((u) => u.username === wanted || u.email === wanted)
  : users.docs.find((u) => u.role === 'admin')
if (!user) {
  console.error(wanted ? `No login named ${wanted}.` : 'No admin login found.')
  process.exit(1)
}

// Also clears any lockout from failed attempts.
await payload.update({
  collection: 'users',
  id: user.id,
  data: { password, loginAttempts: 0, lockUntil: null },
  overrideAccess: true,
})
console.log(`Password reset for ${user.username ?? user.email}.`)
process.exit(0)
