const { MAX_ITEMS, PACKAGE_NAMES } = require('../constants')
const { badRequest } = require('./httpError')
const { parseMenu } = require('./menu')

// Paths the site itself uses, so no business can take them
const RESERVED_SLUGS = ['home', 'admin', 'api', 'uploads', 'login', 'assets', 'static', 'favicon.ico', 'robots.txt']
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const SLUG_MIN = 2
const SLUG_MAX = 50

function parseBilling(billing) {
  if (!billing || typeof billing !== 'object' || !Object.hasOwn(MAX_ITEMS, billing.package)) {
    throw badRequest('INVALID_PACKAGE', `billing.package must be ${PACKAGE_NAMES.join(', ')}`)
  }
  if (billing.photosAndPrices !== undefined && typeof billing.photosAndPrices !== 'boolean') {
    throw badRequest('INVALID_BILLING', 'billing.photosAndPrices must be true or false')
  }
  return billing
}

// " Al-Sham " -> "al-sham"; throws when the slug can't be used
function parseSlug(value) {
  const slug = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (slug.length < SLUG_MIN || slug.length > SLUG_MAX || !SLUG_PATTERN.test(slug)) {
    throw badRequest('INVALID_SLUG', `Slug must be ${SLUG_MIN}-${SLUG_MAX} characters: lowercase letters, numbers and dashes`)
  }
  if (RESERVED_SLUGS.includes(slug)) {
    throw badRequest('SLUG_RESERVED', 'This slug is reserved')
  }
  return slug
}

// Reads a business out of the admin's request body, ready to save.
// The body itself is not changed. Throws a 400 HttpError when something is wrong;
// the rest (names, owner, dates...) is checked by the Mongoose schema.
function parseBusiness(body) {
  if (!body || typeof body !== 'object') {
    throw badRequest('INVALID_BODY', 'Invalid body')
  }

  const billing = parseBilling(body.billing)
  const slug = parseSlug(body.slug)
  const menu = parseMenu(body, billing.package)

  return { ...body, billing, slug, ...menu }
}

module.exports = { parseBusiness, parseSlug, RESERVED_SLUGS }
