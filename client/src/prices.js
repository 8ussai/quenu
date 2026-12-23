// Prices come from client/.env and are fixed: the admin only picks a package.
const env = import.meta.env

export const SETUP_PRICE = Number(env.VITE_SETUP_PRICE)

// maxItems: the biggest menu the package is for (null = no limit; MAX_ITEMS in server/constants.js)
// service: the optional photography and price compilation fee
// annual: the subscription for each year
export const packages = [
  { id: 'small', maxItems: 100, service: Number(env.VITE_SMALL_SERVICE), annual: Number(env.VITE_SMALL_ANNUAL) },
  { id: 'medium', maxItems: 500, service: Number(env.VITE_MEDIUM_SERVICE), annual: Number(env.VITE_MEDIUM_ANNUAL) },
  { id: 'large', maxItems: null, service: Number(env.VITE_LARGE_SERVICE), annual: Number(env.VITE_LARGE_ANNUAL) },
]

export function packageById(id) {
  return packages.find((pack) => pack.id === id)
}

// The package that fits a number of items
export function packageForItems(itemCount) {
  return packages.find((pack) => pack.maxItems === null || itemCount <= pack.maxItems)
}

// All items of a menu: the ones in categories plus the ones without a category
export function countItems(menu) {
  const inCategories = (menu.categories || []).reduce((sum, category) => sum + category.items.length, 0)
  return inCategories + (menu.items || []).length
}

// Where a menu stands against its package's item limit (maxItems null = no limit)
// canAddItems: there is room for one more; tooManyItems: it is already over the limit
export function packageLimit(itemCount, maxItems) {
  return {
    canAddItems: maxItems === null || itemCount < maxItems,
    tooManyItems: maxItems !== null && itemCount > maxItems,
  }
}

// The business's package, or the one that fits its items if it has none yet
export function businessPackage(business) {
  return packageById(business.billing?.package) || packageForItems(countItems(business))
}

// True when we take the photos and compile the prices (menus saved before this choice existed count as yes).
// False when the business brings its own, so the fee is left off the bill.
export function hasService(business) {
  return business.billing?.photosAndPrices !== false
}

// Bill lines for a business: setup, the optional service, and the annual price for each contract year
export function billLines(business) {
  const pack = businessPackage(business)
  const years = business.contract.years || 1
  const lines = [{ key: 'setup', quantity: 1, price: SETUP_PRICE }]
  if (hasService(business)) lines.push({ key: 'service', quantity: 1, price: pack.service })
  lines.push({ key: 'annual', quantity: years, price: pack.annual })
  return lines
}

export function billTotal(lines) {
  return lines.reduce((sum, line) => sum + line.quantity * line.price, 0)
}
