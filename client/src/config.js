// Settings used in more than one place.

// The site's public address, used in QR codes and contracts.
// Set VITE_SITE_URL in client/.env (for example https://qu-enu.com),
// otherwise the current address is used (localhost while developing).
export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin

export const CURRENCY = 'د.أ'

export function formatPrice(price) {
  return `${Number(price).toFixed(2)} ${CURRENCY}`
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('ar-u-nu-latn', { dateStyle: 'long' })
}
