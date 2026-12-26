const { test } = require('node:test')
const assert = require('node:assert/strict')
const Business = require('../models/Business')
const { getImages } = require('../utils/menu')

// The design fields that are not valid, like ['design.layout']
async function designErrors(design) {
  try {
    await new Business({ design }).validate()
  } catch (err) {
    return Object.keys(err.errors).filter((field) => field.startsWith('design.'))
  }
  return []
}

test('a business without a design gets the defaults', () => {
  assert.deepEqual(new Business({}).toObject().design, {
    layout: 'list',
    font: 'Readex Pro',
    accent: '',
    background: '',
    header: 'solid',
    cover: '',
    logoShape: 'rounded',
    logoSize: 'medium',
    corners: 'round',
  })
})

test('a design with allowed values is valid', async () => {
  const design = {
    layout: 'grid',
    font: 'El Messiri',
    accent: '#B3261E',
    background: '#ffffff',
    header: 'cover',
    cover: '/uploads/cover.jpg',
    logoShape: 'none',
    logoSize: 'large',
    corners: 'square',
  }
  assert.deepEqual(await designErrors(design), [])
  assert.deepEqual(new Business({ design }).toObject().design, design)
})

test('a design with a value outside the lists is rejected', async () => {
  for (const field of ['layout', 'font', 'header', 'logoShape', 'logoSize', 'corners']) {
    assert.deepEqual(await designErrors({ [field]: 'bank' }), [`design.${field}`])
  }
})

test('the extra colours are a hex colour or empty', async () => {
  for (const field of ['accent', 'background']) {
    assert.deepEqual(await designErrors({ [field]: '' }), [])
    assert.deepEqual(await designErrors({ [field]: 'red' }), [`design.${field}`])
    assert.deepEqual(await designErrors({ [field]: '#FFF' }), [`design.${field}`])
  }
})

test('getImages includes the cover photo', () => {
  const business = {
    logo: '/uploads/logo.png',
    design: { cover: '/uploads/cover.jpg' },
    items: [{ image: '/uploads/a.png' }],
  }
  assert.deepEqual(getImages(business), ['/uploads/logo.png', '/uploads/cover.jpg', '/uploads/a.png'])
  assert.deepEqual(getImages({ logo: '/uploads/logo.png' }), ['/uploads/logo.png'], 'no design')
  assert.deepEqual(getImages({ logo: '/uploads/logo.png', design: { cover: '' } }), ['/uploads/logo.png'], 'no cover')
})
