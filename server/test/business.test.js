const { test } = require('node:test')
const assert = require('node:assert/strict')
const Business = require('../models/Business')
const { parseBusiness, parseSlug } = require('../utils/business')

function codeOf(fn) {
  try {
    fn()
  } catch (err) {
    return err.code
  }
  return null
}

const valid = { slug: ' Al-Sham ', billing: { package: 'small' }, items: [{ price: 1 }] }

test('parseBusiness cleans the slug and keeps the rest', () => {
  const business = parseBusiness({ ...valid, type: 'restaurant' })
  assert.equal(business.slug, 'al-sham')
  assert.equal(business.type, 'restaurant')
  assert.deepEqual(business.categories, [])
  assert.equal(valid.slug, ' Al-Sham ', 'the body is not changed')
})

test('a business can only have a known type', () => {
  const typeError = (type) => new Business({ type }).validateSync().errors.type
  for (const type of ['restaurant', 'cafe', 'market']) {
    assert.equal(typeError(type), undefined)
  }
  assert.ok(typeError('bank'))
})

test('parseBusiness checks the billing', () => {
  assert.equal(codeOf(() => parseBusiness({ ...valid, billing: undefined })), 'INVALID_PACKAGE')
  assert.equal(codeOf(() => parseBusiness({ ...valid, billing: { package: 'huge' } })), 'INVALID_PACKAGE')
  assert.equal(codeOf(() => parseBusiness({ ...valid, billing: { package: 'toString' } })), 'INVALID_PACKAGE')
  assert.equal(
    codeOf(() => parseBusiness({ ...valid, billing: { package: 'small', photosAndPrices: 'yes' } })),
    'INVALID_BILLING',
  )
})

test('parseBusiness passes the package to the menu check', () => {
  const items = Array.from({ length: 101 }, () => ({ price: 1 }))
  assert.equal(codeOf(() => parseBusiness({ ...valid, items })), 'TOO_MANY_ITEMS')
  assert.equal(codeOf(() => parseBusiness({ ...valid, items, billing: { package: 'medium' } })), null)
})

test('parseSlug rejects bad and reserved slugs', () => {
  assert.equal(codeOf(() => parseSlug('a')), 'INVALID_SLUG')
  assert.equal(codeOf(() => parseSlug('-abc')), 'INVALID_SLUG')
  assert.equal(codeOf(() => parseSlug('ab--c')), 'INVALID_SLUG')
  assert.equal(codeOf(() => parseSlug('x'.repeat(51))), 'INVALID_SLUG')
  assert.equal(codeOf(() => parseSlug(42)), 'INVALID_SLUG')
  assert.equal(codeOf(() => parseSlug('Admin')), 'SLUG_RESERVED')
  assert.equal(parseSlug('cafe-2'), 'cafe-2')
})
