import { describe, expect, test } from 'vitest'
import { billLines, billTotal, countItems, hasService, packageForItems, packageLimit, packages } from '../prices.js'

const item = { name: { en: 'Tea' }, price: 1 }

describe('countItems', () => {
  test('counts the items in categories and the loose ones', () => {
    expect(countItems({ categories: [{ items: [item, item] }, { items: [item] }], items: [] })).toBe(3)
    expect(countItems({ items: [item] })).toBe(1)
    expect(countItems({})).toBe(0)
  })
})

describe('packageForItems', () => {
  test('picks the smallest package that fits', () => {
    expect(packageForItems(0).id).toBe('small')
    expect(packageForItems(100).id).toBe('small')
    expect(packageForItems(101).id).toBe('medium')
    expect(packageForItems(501).id).toBe('large')
  })
})

describe('packageLimit', () => {
  test('allows more items below the limit', () => {
    expect(packageLimit(99, 100)).toEqual({ canAddItems: true, tooManyItems: false })
  })
  test('stops adding at the limit', () => {
    expect(packageLimit(100, 100)).toEqual({ canAddItems: false, tooManyItems: false })
  })
  test('is over the limit above it', () => {
    expect(packageLimit(101, 100)).toEqual({ canAddItems: false, tooManyItems: true })
  })
  test('has no limit for null', () => {
    expect(packageLimit(10000, null)).toEqual({ canAddItems: true, tooManyItems: false })
  })
})

describe('bill', () => {
  const business = { billing: { package: 'medium' }, contract: { years: 3 } }
  const medium = packages.find((pack) => pack.id === 'medium')

  test('has setup, service and one annual line per year', () => {
    const lines = billLines(business)
    expect(lines.map((line) => line.key)).toEqual(['setup', 'service', 'annual'])
    expect(lines[1].price).toBe(medium.service)
    expect(lines[2]).toEqual({ key: 'annual', quantity: 3, price: medium.annual })
  })

  test('leaves the service off when the business brings its own photos and prices', () => {
    const own = { ...business, billing: { package: 'medium', photosAndPrices: false } }
    expect(hasService(own)).toBe(false)
    expect(billLines(own).map((line) => line.key)).toEqual(['setup', 'annual'])
  })

  test('counts old businesses without the choice as having the service', () => {
    expect(hasService({ billing: { package: 'small' } })).toBe(true)
  })

  test('adds up quantity times price', () => {
    expect(billTotal([{ quantity: 1, price: 80 }, { quantity: 2, price: 50 }])).toBe(180)
  })
})
