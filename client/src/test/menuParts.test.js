import { describe, expect, test } from 'vitest'
import { hasName, menuNameError, newCategory, withoutReactKeys } from '../components/admin/menuParts.js'

const t = (key, values) => (values ? `${key}:${JSON.stringify(values)}` : key)

describe('withoutReactKeys', () => {
  test('removes every _key and leaves the rest', () => {
    const menu = { categories: [newCategory()], items: [] }
    const clean = withoutReactKeys(menu)
    expect(JSON.stringify(clean)).not.toContain('_key')
    expect(clean.categories[0].items).toHaveLength(1)
    expect(menu.categories[0]._key).toBeTruthy()
  })
})

describe('hasName', () => {
  test('needs Arabic or English', () => {
    expect(hasName({ ar: ' ', en: 'Tea' })).toBe(true)
    expect(hasName({ ar: '  ', en: '' })).toBe(false)
    expect(hasName(undefined)).toBe(false)
  })
})

describe('menuNameError', () => {
  test('is empty when everything has a name', () => {
    const menu = { categories: [{ name: { en: 'Drinks' }, items: [{ name: { en: 'Tea' } }] }], items: [] }
    expect(menuNameError(menu, t, 'en')).toBe('')
  })
  test('names the first category without a name', () => {
    const menu = { categories: [{ name: { en: 'A' }, items: [] }, { name: {}, items: [] }], items: [] }
    expect(menuNameError(menu, t, 'en')).toBe('form.errorCategoryName:{"number":2}')
  })
  test('names the category of an item without a name', () => {
    const menu = { categories: [{ name: { en: 'Drinks' }, items: [{ name: {} }] }], items: [] }
    expect(menuNameError(menu, t, 'en')).toBe('form.errorItemName:{"category":"Drinks"}')
  })
  test('reports a loose item without a name', () => {
    expect(menuNameError({ categories: [], items: [{ name: {} }] }, t, 'en')).toBe('form.errorListItemName')
  })
})
