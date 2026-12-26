// Settings used in more than one place.

// The site's public address, used in QR codes and contracts.
// Set VITE_SITE_URL in client/.env (for example https://qu-enu.com),
// otherwise the current address is used (localhost while developing).
export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin

// The address printed on bills, contracts and the home footer
export const SITE_DOMAIN = 'qu-enu.com'

// Quenu's Instagram page, linked in the home footer and printed on bills and contracts
export const INSTAGRAM_HANDLE = 'qu.enu'
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`

// The kinds of business (BUSINESS_TYPES in server/constants.js); the first one is the default
export const BUSINESS_TYPES = ['restaurant', 'cafe', 'market']

export const DAY_MS = 24 * 60 * 60 * 1000
