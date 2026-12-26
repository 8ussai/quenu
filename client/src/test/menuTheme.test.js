import { describe, expect, test } from 'vitest'
import { DEFAULT_COLOR, contrast, menuColorStyle, menuColors, menuThemeStyle, themeColor } from '../menuTheme.js'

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

describe('menuColors', () => {
  test('all text is readable, whatever colours are picked', () => {
    const levels = ['00', '40', '80', 'C0', 'FF']
    const colors = levels.flatMap((r) => levels.flatMap((g) => levels.map((b) => `#${r}${g}${b}`)))
    const designs = colors.flatMap((color) => [
      { theme: color },
      { theme: DEFAULT_COLOR, accent: color },
      { theme: DEFAULT_COLOR, background: color },
    ])
    for (const design of designs) {
      for (const dark of [false, true]) {
        const { brand, onBrand, page, surface, text, muted, accent } = menuColors(design, dark)
        const lowest = Math.min(
          contrast(onBrand, brand),
          ...[page, surface].flatMap((behind) => [text, muted, accent].map((color) => contrast(color, behind))),
        )
        expect(lowest, JSON.stringify({ ...design, dark })).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  test('uses the extra colours when they are set', () => {
    const colors = menuColors({ theme: '#0F5C45', accent: '#B3261E', background: '#FFFFFF' })
    expect(colors.page).toBe('#FFFFFF')
    expect(colors.accent.toUpperCase()).toBe('#B3261E')
  })

  test('gives CSS variables', () => {
    const style = menuColorStyle(menuColors({ theme: '#0F5C45' }, true), true)
    expect(style['--menu-brand']).toBe('#0F5C45')
    expect(style['--menu-on-brand']).toBe('#FFFFFF')
    expect(style.colorScheme).toBe('dark')
  })
})
