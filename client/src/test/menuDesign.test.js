import { describe, expect, test } from 'vitest'
import * as server from '../../../server/constants.js'
import * as client from '../menuDesign.js'

const { DEFAULT_DESIGN, LOOKS, fullDesign, shownHeader } = client

test('the lists are the same as on the server', () => {
  for (const list of ['MENU_LAYOUTS', 'MENU_FONTS', 'HEADER_STYLES', 'LOGO_SHAPES', 'LOGO_SIZES', 'CORNER_STYLES']) {
    expect(client[list], list).toEqual(server.default[list])
  }
})

test('the ready-made looks only use allowed values', () => {
  for (const { theme, design } of LOOKS) {
    expect(theme).toMatch(/^#[0-9A-F]{6}$/)
    expect(client.MENU_LAYOUTS).toContain(design.layout)
    expect(client.MENU_FONTS).toContain(design.font)
    expect(client.HEADER_STYLES).toContain(design.header)
    expect(client.LOGO_SHAPES).toContain(design.logoShape)
    expect(client.LOGO_SIZES).toContain(design.logoSize)
    expect(client.CORNER_STYLES).toContain(design.corners)
    // every field except the cover, so a look replaces the one before it completely
    expect([...Object.keys(design), 'cover'].sort()).toEqual(Object.keys(DEFAULT_DESIGN).sort())
  }
})

describe('fullDesign', () => {
  test('fills in what is missing', () => {
    expect(fullDesign(undefined)).toEqual(DEFAULT_DESIGN)
    expect(fullDesign({ layout: 'grid' })).toEqual({ ...DEFAULT_DESIGN, layout: 'grid' })
  })
})

describe('shownHeader', () => {
  test('a cover header needs a photo', () => {
    expect(shownHeader({ header: 'cover', cover: '' })).toBe('solid')
    expect(shownHeader({ header: 'cover', cover: '/uploads/a.jpg' })).toBe('cover')
    expect(shownHeader({ header: 'simple', cover: '' })).toBe('simple')
  })
})
