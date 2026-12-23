const { test } = require('node:test')
const assert = require('node:assert/strict')
const { getImages, parseMenu } = require('../utils/menu')

function items(count) {
  return Array.from({ length: count }, () => ({ name: { en: 'Tea' }, price: 1 }))
}

function codeOf(fn) {
  try {
    fn()
  } catch (err) {
    return err.code
  }
  return null
}

test('parseMenu fills in missing lists without changing the body', () => {
  const body = { categories: [{ name: { en: 'Drinks' } }] }
  const menu = parseMenu(body, 'small')
  assert.deepEqual(menu, { categories: [{ name: { en: 'Drinks' }, items: [] }], items: [] })
  assert.equal(body.items, undefined)
  assert.equal(body.categories[0].items, undefined)
})

test('parseMenu rejects a body that is not an object', () => {
  assert.equal(codeOf(() => parseMenu(null, 'small')), 'INVALID_BODY')
  assert.equal(codeOf(() => parseMenu('menu', 'small')), 'INVALID_BODY')
})

test('parseMenu rejects lists that are not arrays', () => {
  assert.equal(codeOf(() => parseMenu({ items: 'x' }, 'small')), 'INVALID_MENU')
  assert.equal(codeOf(() => parseMenu({ categories: [{ items: 'x' }] }, 'small')), 'INVALID_MENU')
  assert.equal(codeOf(() => parseMenu({ categories: [null] }, 'small')), 'INVALID_MENU')
  assert.equal(codeOf(() => parseMenu({ items: [null] }, 'small')), 'INVALID_MENU')
})

test('parseMenu rejects categories and loose items together', () => {
  const body = { categories: [{ items: items(1) }], items: items(1) }
  assert.equal(codeOf(() => parseMenu(body, 'small')), 'MIXED_MENU')
})

test('parseMenu checks prices', () => {
  assert.equal(codeOf(() => parseMenu({ items: [{ price: -1 }] }, 'small')), 'INVALID_PRICE')
  assert.equal(codeOf(() => parseMenu({ items: [{ price: 'abc' }] }, 'small')), 'INVALID_PRICE')
  assert.equal(codeOf(() => parseMenu({ items: [{ price: '2.5' }, { price: 0 }, {}] }, 'small')), null)
})

test('parseMenu enforces the package item limit', () => {
  assert.equal(codeOf(() => parseMenu({ items: items(100) }, 'small')), null)
  assert.equal(codeOf(() => parseMenu({ items: items(101) }, 'small')), 'TOO_MANY_ITEMS')
  assert.equal(codeOf(() => parseMenu({ categories: [{ items: items(501) }] }, 'medium')), 'TOO_MANY_ITEMS')
  assert.equal(codeOf(() => parseMenu({ items: items(2000) }, 'large')), null)
})

test('getImages lists the logo and every item photo', () => {
  const business = {
    logo: '/uploads/logo.png',
    categories: [{ items: [{ image: '/uploads/a.png' }, { image: '' }] }, {}],
    items: [{ image: '/uploads/b.png' }, {}],
  }
  assert.deepEqual(getImages(business), ['/uploads/logo.png', '/uploads/a.png', '/uploads/b.png'])
  assert.deepEqual(getImages({}), [])
})
