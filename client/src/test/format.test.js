import { describe, expect, test } from 'vitest'
import { formatPrice, localName, onlyPhone, yearsLabel } from '../format.js'

describe('formatPrice', () => {
  test('shows two decimals and the currency of the language', () => {
    expect(formatPrice(5, 'en')).toBe('5.00 JOD')
    expect(formatPrice('3.5', 'ar')).toBe('3.50 د.أ')
  })
})

describe('localName', () => {
  test('gives the asked language, or the other one when it is missing', () => {
    expect(localName({ ar: 'شاي', en: 'Tea' }, 'en')).toBe('Tea')
    expect(localName({ ar: 'شاي', en: '' }, 'en')).toBe('شاي')
    expect(localName({ en: 'Tea' }, 'ar')).toBe('Tea')
    expect(localName(undefined, 'ar')).toBe('')
  })
})

describe('yearsLabel', () => {
  const t = (key, values) => (values ? `${key}:${values.n}` : key)
  test('has its own words for one and two years', () => {
    expect(yearsLabel(1, t)).toBe('years.one')
    expect(yearsLabel(2, t)).toBe('years.two')
    expect(yearsLabel(4, t)).toBe('years.many:4')
  })
})

describe('onlyPhone', () => {
  test('keeps digits and one leading plus', () => {
    expect(onlyPhone('+962 79-123 4567')).toBe('+962791234567')
    expect(onlyPhone('07a9+1')).toBe('0791')
    expect(onlyPhone('  +1')).toBe('+1')
  })
  test('turns Arabic digits into Latin ones', () => {
    expect(onlyPhone('٠٧٩١٢٣')).toBe('079123')
  })
})
