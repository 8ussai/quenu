// Paths to the logo files in client/public/logo

// The logo for each language (and light versions for dark backgrounds)
export function logoFor(lang, light = false) {
  return `/logo/logo-${lang}${light ? '-light' : ''}.svg`
}

// The square symbol, white on dark backgrounds
export function symbolFor(light = false) {
  return `/logo/symbol${light ? '-light' : ''}.svg`
}
