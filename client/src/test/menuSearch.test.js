import { describe, expect, test } from 'vitest'
import { menuSections, normalize, searchSections } from '../components/menu/menuSearch.js'

const rice = { _id: '1', name: { ar: 'أرز', en: 'Rice' } }
const coffee = { _id: '2', name: { ar: 'قَهوة', en: 'Coffee' }, description: 'With cardamom' }
const sections = menuSections({ categories: [
  { _id: 'a', name: { en: 'Food' }, items: [rice] },
  { _id: 'b', name: { en: 'Drinks' }, items: [coffee] },
] })

const found = (query) => searchSections(sections, query).flatMap((section) => section.items)

test('normalize evens out Arabic spelling and case', () => {
  expect(normalize(' أرز ')).toBe('ارز')
  expect(normalize('قَهوة')).toBe('قهوه')
  expect(normalize('TEA')).toBe('tea')
  expect(normalize(undefined)).toBe('')
})

describe('menuSections', () => {
  test('a plain list is one section without a name', () => {
    expect(menuSections({ items: [rice] })).toEqual([{ id: 'all', name: null, items: [rice] }])
  })
  test('an empty menu has no sections', () => {
    expect(menuSections({ categories: [], items: [] })).toEqual([])
    expect(menuSections({})).toEqual([])
  })
})

describe('searchSections', () => {
  test('finds names in both languages and descriptions', () => {
    expect(found('ارز')).toEqual([rice])
    expect(found('قهوه')).toEqual([coffee])
    expect(found('COFF')).toEqual([coffee])
    expect(found('cardamom')).toEqual([coffee])
  })
  test('leaves out sections without results', () => {
    expect(searchSections(sections, 'rice')).toHaveLength(1)
    expect(searchSections(sections, 'pizza')).toEqual([])
  })
  test('an empty search gives the whole menu', () => {
    expect(searchSections(sections, '  ')).toBe(sections)
  })
})
