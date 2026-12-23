// Turning values into text for the page, in Arabic or English.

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

// "1 year", "2 years" (Arabic has its own word for two), "3 years"...
// t: a translate function, like the one from useLanguage()
export function yearsLabel(years, t) {
  if (years === 1) return t('years.one')
  if (years === 2) return t('years.two')
  return t('years.many', { n: years })
}

// Keeps only what a phone number can have: digits and one + at the start.
// Arabic digits (٠١٢…) become 0 1 2…, so an Arabic keyboard works too.
export function onlyPhone(text) {
  const latin = text.replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
  const plus = latin.trimStart().startsWith('+') ? '+' : ''
  return plus + latin.replace(/\D/g, '')
}
