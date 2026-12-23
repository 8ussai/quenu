import { describe, expect, test } from 'vitest'
import { DEFAULT_COLOR, menuThemeStyle, themeColor } from '../menuTheme.js'

describe('themeColor', () => {
  test('keeps a hex colour', () => {
    expect(themeColor('#AABBCC')).toBe('#AABBCC')
  })
  test('maps old theme names and falls back to the default', () => {
    expect(themeColor('mint')).toBe('#00B37E')
    expect(themeColor('nonsense')).toBe(DEFAULT_COLOR)
    expect(themeColor(undefined)).toBe(DEFAULT_COLOR)
  })
})

describe('menuThemeStyle', () => {
  test('uses dark text on a light brand colour and white on a dark one', () => {
    expect(menuThemeStyle('#F6F8F7')['--on-brand']).toBe('#121614')
    expect(menuThemeStyle('#0F5C45')['--on-brand']).toBe('#FFFFFF')
  })
  test('gives every colour variable', () => {
    expect(Object.keys(menuThemeStyle('#F28C28'))).toEqual([
      '--brand', '--on-brand', '--light-bg', '--light-accent', '--dark-bg', '--dark-surface', '--dark-accent',
    ])
  })
})
