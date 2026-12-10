// Settings used in more than one place.

// The site's public address, used in QR codes and contracts.
// Set VITE_SITE_URL in client/.env (for example https://qu-enu.com),
// otherwise the current address is used (localhost while developing).
export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin

// Quenu's Instagram page, linked in the home footer and printed on bills and contracts
export const INSTAGRAM_HANDLE = 'qu.enu'
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`

const CURRENCY = { ar: 'د.أ', en: 'JOD' }
const LOCALE = { ar: 'ar-u-nu-latn', en: 'en-GB' }

// 5 -> "5.00 د.أ" in Arabic, "5.00 JOD" in English
export function formatPrice(price, lang = 'ar') {
  const amount = Number(price).toFixed(2)
  return `${amount} ${CURRENCY[lang]}`
}

export function formatDate(date, lang = 'ar', style = 'long') {
  return new Date(date).toLocaleDateString(LOCALE[lang], { dateStyle: style })
}

export function formatDateTime(date, lang = 'ar') {
  return new Date(date).toLocaleString(LOCALE[lang], { dateStyle: 'medium', timeStyle: 'short' })
}

// A name saved in two languages, like { ar: 'شاي', en: 'Tea' }.
// Gives the name in the asked language, or the other one if it is missing.
export function localName(name, lang = 'ar') {
  const other = lang === 'ar' ? 'en' : 'ar'
  return name?.[lang] || name?.[other] || ''
}

// Gets the public list of businesses. Always gives an array (empty if the server fails),
// so a page that lists them never breaks.
export async function fetchBusinesses() {
  try {
    const res = await fetch('/api/businesses')
    const data = await res.json()
    return res.ok && Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// The logo for each language (and light versions for dark backgrounds)
export function logoFor(lang, light = false) {
  return `/logo/logo-${lang}${light ? '-light' : ''}.svg`
}

// The square symbol, white on dark backgrounds
export function symbolFor(light = false) {
  return `/logo/symbol${light ? '-light' : ''}.svg`
}

// Keeps only what a phone number can have: digits and one + at the start.
// Arabic digits (٠١٢…) become 0 1 2…, so an Arabic keyboard works too.
export function onlyPhone(text) {
  const latin = text.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  const plus = latin.trimStart().startsWith('+') ? '+' : ''
  return plus + latin.replace(/\D/g, '')
}
