const crypto = require('crypto')

function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

// True when the given email matches the expected one (case and spaces ignored).
// Compares in constant time, so the answer time doesn't hint at how much matched.
function sameEmail(given, expected) {
  if (typeof given !== 'string' || typeof expected !== 'string' || !expected) {
    return false
  }

  const givenBytes = Buffer.from(normalizeEmail(given))
  const expectedBytes = Buffer.from(normalizeEmail(expected))

  if (givenBytes.length !== expectedBytes.length) {
    return false
  }

  return crypto.timingSafeEqual(givenBytes, expectedBytes)
}

module.exports = sameEmail
