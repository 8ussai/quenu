import { describe, expect, test } from 'vitest'
import { emptyBusiness, toForm, toServerBusiness } from '../components/admin/businessFormValues.js'
import { previewBusiness } from '../components/admin/previewBusiness.js'
import { DEFAULT_DESIGN } from '../menuDesign.js'

describe('previewBusiness', () => {
  test('an empty form shows sample items, a placeholder name and a logo', () => {
    const { business, isSample } = previewBusiness(emptyBusiness(), 'Business name')
    expect(isSample).toBe(true)
    expect(business.name.en).toBe('Business name')
    expect(business.logo).toBeTruthy()
    expect(business.categories.length).toBeGreaterThan(0)
  })

  test('shows only the named items once there are some', () => {
    const form = { ...emptyBusiness(), name: { ar: '', en: 'Cafe' }, items: [{ name: { en: 'Tea' }, price: 1 }, { name: { en: ' ' }, price: '' }] }
    const { business, isSample } = previewBusiness(form, 'x')
    expect(isSample).toBe(false)
    expect(business.name.en).toBe('Cafe')
    expect(business.items).toHaveLength(1)
    expect(business.categories).toEqual([])
  })
})

describe('design in the form', () => {
  const contract = { startDate: '2026-01-10', endDate: '2027-01-10' }

  test('a new business starts with the defaults and sends all of them', () => {
    expect(toServerBusiness(emptyBusiness()).design).toEqual(DEFAULT_DESIGN)
  })
  test('a saved design is kept and filled in', () => {
    const form = toForm({ billing: { package: 'small' }, contract, design: { layout: 'grid' } })
    expect(form.design).toEqual({ ...DEFAULT_DESIGN, layout: 'grid' })
  })
})
