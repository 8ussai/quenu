// The choices for a menu's design. The lists are the same as in server/constants.js
// (test/menuDesign.test.js checks that); the first one in each list is the default.

export const MENU_LAYOUTS = ['list', 'grid', 'large', 'classic']
export const MENU_FONTS = ['Readex Pro', 'Cairo', 'Tajawal', 'Almarai', 'El Messiri', 'Changa']
export const HEADER_STYLES = ['solid', 'cover', 'simple']
export const LOGO_SHAPES = ['rounded', 'circle', 'none']
export const LOGO_SIZES = ['medium', 'small', 'large']
export const CORNER_STYLES = ['round', 'square']

export const DEFAULT_DESIGN = {
  layout: MENU_LAYOUTS[0],
  font: MENU_FONTS[0],
  accent: '', // prices and links; empty = the main colour
  background: '', // empty = made from the main colour
  header: HEADER_STYLES[0],
  cover: '',
  logoShape: LOGO_SHAPES[0],
  logoSize: LOGO_SIZES[0],
  corners: CORNER_STYLES[0],
}

// Ready-made looks: they only fill in the form, and leave the cover photo as it is.
// theme is the main colour, which is saved outside the design.
export const LOOKS = [
  {
    id: 'fresh',
    theme: '#0F5C45',
    design: {
      layout: 'list', font: 'Readex Pro', accent: '', background: '',
      header: 'solid', logoShape: 'rounded', logoSize: 'medium', corners: 'round',
    },
  },
  {
    id: 'photo',
    theme: '#B3402A',
    design: {
      layout: 'large', font: 'Cairo', accent: '', background: '#FFFFFF',
      header: 'cover', logoShape: 'circle', logoSize: 'medium', corners: 'round',
    },
  },
  {
    id: 'elegant',
    theme: '#6B2340',
    design: {
      layout: 'classic', font: 'El Messiri', accent: '#8A5A14', background: '#FBF3F0',
      header: 'simple', logoShape: 'none', logoSize: 'large', corners: 'square',
    },
  },
  {
    id: 'bold',
    theme: '#F2B705',
    design: {
      layout: 'grid', font: 'Changa', accent: '#B3261E', background: '#FFFDF4',
      header: 'solid', logoShape: 'circle', logoSize: 'large', corners: 'round',
    },
  },
]

// A design with every field, also when some (or all) are missing
export function fullDesign(design) {
  return { ...DEFAULT_DESIGN, ...design }
}

// The header to show: a cover header without a photo looks like the solid one
export function shownHeader(design) {
  return design.header === 'cover' && !design.cover ? 'solid' : design.header
}

// Loads a menu font from Google Fonts, once. index.html already loads the default one.
export function loadMenuFont(font) {
  if (font === DEFAULT_DESIGN.font || !MENU_FONTS.includes(font)) return
  const id = `menu-font-${font.replace(/ /g, '-')}`
  if (document.getElementById(id)) return

  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@400;700&display=swap`
  document.head.append(link)
}
