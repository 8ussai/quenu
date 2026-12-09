// Turns the one colour the admin picks into all the colours a menu needs,
// for light mode and for dark mode (the menu follows the phone's setting).

const INK = '#121614'
const WHITE = '#FFFFFF'
const DARK_SURFACE = '#1E2421'

// menus saved before the colour picker had these names
const OLD_THEMES = { mint: '#00B37E', dark: '#121614', light: '#F6F8F7' }

export const DEFAULT_COLOR = '#0F5C45'

export function themeColor(theme) {
  if (/^#[0-9a-f]{6}$/i.test(theme || '')) return theme
  return OLD_THEMES[theme] || DEFAULT_COLOR
}

function toRgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

function toHex(rgb) {
  return '#' + rgb.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')
}

// amount 0 = colour a, 1 = colour b
function mix(a, b, amount) {
  const ra = toRgb(a)
  const rb = toRgb(b)
  return toHex(ra.map((n, i) => n + (rb[i] - n) * amount))
}

// how light a colour looks, 0 (black) to 1 (white)
function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((n) => {
    const c = n / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// 1 to 21; text needs at least 4.5 to be easy to read
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

// moves a colour toward "toward" until it is readable on "background"
function readableOn(color, background, toward) {
  for (let amount = 0; amount <= 1; amount += 0.1) {
    const result = mix(color, toward, amount)
    if (contrast(result, background) >= 4.5) return result
  }
  return toward
}

// CSS variables for the menu page (used in BusinessMenu.css)
export function menuThemeStyle(theme) {
  const brand = themeColor(theme)
  return {
    '--brand': brand,
    '--on-brand': contrast(brand, INK) >= contrast(brand, WHITE) ? INK : WHITE,
    '--light-bg': mix(brand, WHITE, 0.93),
    '--light-accent': readableOn(brand, WHITE, INK),
    '--dark-bg': mix(brand, INK, 0.9),
    '--dark-surface': mix(brand, DARK_SURFACE, 0.88),
    '--dark-accent': readableOn(brand, DARK_SURFACE, WHITE),
  }
}
