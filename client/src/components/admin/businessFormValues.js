// Turning a business into form values and back, plus the small cleaners the form fields use.
import { BUSINESS_TYPES, DAY_MS } from '../../config.js'
import { fullDesign } from '../../menuDesign.js'
import { DEFAULT_COLOR, themeColor } from '../../menuTheme.js'
import { hasService } from '../../prices.js'
import { newItem, withoutReactKeys } from './menuParts.js'

const YEAR_MS = 365.25 * DAY_MS

// Fields the server makes itself, so they are not sent back
const SERVER_FIELDS = ['_id', '__v', 'createdAt', 'updatedAt']

// "2026-12-07T00:00:00.000Z" -> "2026-12-07" (the format date inputs use)
export function toInputDate(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : ''
}

// Today on the admin's own calendar, like "2026-12-09".
// (toISOString would give the UTC date, which is still yesterday in Jordan until 3 am.)
export function todayInputDate(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// The contract ends the given number of years after it starts.
// "2026-12-07" is read as midnight UTC, so the years are added in UTC too.
export function endDate(startDate, years) {
  const date = new Date(startDate)
  date.setUTCFullYear(date.getUTCFullYear() + Number(years))
  return toInputDate(date)
}

// Number of whole years between two dates (for menus saved before "years" existed)
export function yearsBetween(start, end) {
  return Math.max(1, Math.round((new Date(end) - new Date(start)) / YEAR_MS))
}

export function emptyBusiness() {
  return {
    name: { ar: '', en: '' },
    slug: '',
    type: BUSINESS_TYPES[0],
    logo: '',
    theme: DEFAULT_COLOR,
    design: fullDesign(),
    instagram: '',
    owner: { name: '', phone: '', email: '' },
    // a menu has categories (each with items) OR one plain list of items, never both
    categories: [],
    items: [newItem()],
    billing: { package: 'small', photosAndPrices: true },
    contract: { startDate: todayInputDate(), years: 1 },
  }
}

// Turns a business from the server into form values
export function toForm(business) {
  const { contract } = business
  return {
    ...business,
    categories: business.categories || [],
    items: business.items || [],
    theme: themeColor(business.theme),
    design: fullDesign(business.design),
    instagram: business.instagram || '',
    billing: { package: business.billing.package || 'small', photosAndPrices: hasService(business) },
    contract: {
      startDate: toInputDate(contract.startDate),
      years: contract.years || yearsBetween(contract.startDate, contract.endDate),
    },
  }
}

// Turns form values into the body the server expects.
// The end date and expiry come from the start date and the number of years.
export function toServerBusiness(form) {
  const body = withoutReactKeys(form)
  for (const field of SERVER_FIELDS) delete body[field]
  const contractEnd = endDate(form.contract.startDate, form.contract.years)
  body.contract.endDate = contractEnd
  body.expiresAt = contractEnd
  return body
}

// Only lowercase English letters, numbers and dashes
export function cleanSlug(text) {
  return text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

// Keeps only the Instagram username: "@qu.enu" or "https://www.instagram.com/qu.enu/" -> "qu.enu"
export function cleanInstagram(text) {
  const handle = text.trim().replace(/^.*instagram\.com\//i, '').split(/[/?#]/)[0]
  return handle.toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 30)
}
