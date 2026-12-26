// Values used in more than one server file.
// Some are copied in the client: keep them the same there.

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

const BUSINESS_TYPES = ['restaurant', 'cafe', 'market']
const REQUEST_STATUSES = ['new', 'done']

// The most items each package allows (client/src/prices.js has the same numbers)
const MAX_ITEMS = { small: 100, medium: 500, large: Infinity }
const PACKAGE_NAMES = Object.keys(MAX_ITEMS)

// The menu colour when none is picked (DEFAULT_COLOR in client/src/menuTheme.js)
const DEFAULT_THEME = '#0F5C45'

// The choices for a menu's design (client/src/menuDesign.js has the same lists).
// The first one in each list is the default.
const MENU_LAYOUTS = ['list', 'grid', 'large', 'classic']
const MENU_FONTS = ['Readex Pro', 'Cairo', 'Tajawal', 'Almarai', 'El Messiri', 'Changa']
const HEADER_STYLES = ['solid', 'cover', 'simple']
const LOGO_SHAPES = ['rounded', 'circle', 'none']
const LOGO_SIZES = ['medium', 'small', 'large']
const CORNER_STYLES = ['round', 'square']

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024 // 2 MB (MAX_SIZE in client ImageUpload.jsx)

module.exports = {
  MINUTE_MS,
  HOUR_MS,
  DAY_MS,
  BUSINESS_TYPES,
  REQUEST_STATUSES,
  MAX_ITEMS,
  PACKAGE_NAMES,
  DEFAULT_THEME,
  MENU_LAYOUTS,
  MENU_FONTS,
  HEADER_STYLES,
  LOGO_SHAPES,
  LOGO_SIZES,
  CORNER_STYLES,
  MAX_UPLOAD_BYTES,
}
