import { describe, expect, test } from 'vitest'
import {
  cleanInstagram,
  cleanSlug,
  emptyBusiness,
  endDate,
  toForm,
  toServerBusiness,
  todayInputDate,
  yearsBetween,
} from '../components/admin/businessFormValues.js'

describe('dates', () => {
  test('the contract ends whole years after it starts', () => {
    expect(endDate('2026-12-07', 1)).toBe('2027-12-07')
    expect(endDate('2028-02-29', 1)).toBe('2029-03-01')
  })
  test('today is the local calendar date', () => {
    expect(todayInputDate(new Date(2026, 0, 5, 1, 30))).toBe('2026-01-05')
  })
  test('years between two dates are rounded, at least 1', () => {
    expect(yearsBetween('2026-01-01', '2028-01-01')).toBe(2)
    expect(yearsBetween('2026-01-01', '2026-02-01')).toBe(1)
  })
})

describe('cleaners', () => {
  test('cleanSlug keeps lowercase letters, numbers and dashes', () => {
    expect(cleanSlug('Al Sham Café 2')).toBe('al-sham-caf-2')
  })
  test('cleanInstagram keeps only the username', () => {
    expect(cleanInstagram('@Qu.Enu')).toBe('qu.enu')
    expect(cleanInstagram('https://www.instagram.com/qu.enu/?hl=en')).toBe('qu.enu')
  })
})

describe('form values', () => {
  test('toServerBusiness drops server fields and React keys and sets the end dates', () => {
    const form = { ...emptyBusiness(), _id: 'x', __v: 0, createdAt: 'a', updatedAt: 'b' }
    form.contract = { startDate: '2026-01-10', years: 2 }
    const body = toServerBusiness(form)
    expect(body._id).toBeUndefined()
    expect(body.createdAt).toBeUndefined()
    expect(JSON.stringify(body)).not.toContain('_key')
    expect(body.contract.endDate).toBe('2028-01-10')
    expect(body.expiresAt).toBe('2028-01-10')
    expect(form.contract.endDate).toBeUndefined()
  })

  test('toForm fills in values that older businesses lack', () => {
    const business = {
      name: { en: 'Cafe' },
      theme: 'mint',
      billing: { package: 'medium' },
      contract: { startDate: '2026-01-10T00:00:00.000Z', endDate: '2029-01-10T00:00:00.000Z' },
    }
    const form = toForm(business)
    expect(form.theme).toBe('#00B37E')
    expect(form.instagram).toBe('')
    expect(form.categories).toEqual([])
    expect(form.billing).toEqual({ package: 'medium', photosAndPrices: true })
    expect(form.contract).toEqual({ startDate: '2026-01-10', years: 3 })
  })
})
