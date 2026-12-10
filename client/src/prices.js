// Prices come from client/.env and are fixed: the admin only picks a package.
const env = import.meta.env

export const SETUP_PRICE = Number(env.VITE_SETUP_PRICE)

// maxItems: the biggest menu the package is for (null = no limit)
// service: the optional photography and price compilation fee (the .env names still say INSTALLATION)
// annual: the subscription for each year
export const packages = [
  { id: 'small', maxItems: 100, service: Number(env.VITE_SMALL_INSTALLATION), annual: Number(env.VITE_SMALL_ANNUAL) },
  { id: 'medium', maxItems: 500, service: Number(env.VITE_MEDIUM_INSTALLATION), annual: Number(env.VITE_MEDIUM_ANNUAL) },
  { id: 'large', maxItems: null, service: Number(env.VITE_LARGE_INSTALLATION), annual: Number(env.VITE_LARGE_ANNUAL) },
]

// The package that fits a number of items
export function packageForItems(itemCount) {
  return packages.find((p) => p.maxItems === null || itemCount <= p.maxItems)
}

// All items of a menu: the ones in categories plus the ones without a category
export function countItems(business) {
  const inCategories = (business.categories || []).reduce((sum, c) => sum + c.items.length, 0)
  return inCategories + (business.items || []).length
}

// The business's package, or the one that fits its items if it has none yet
export function businessPackage(business) {
  return packages.find((p) => p.id === business.billing?.package) || packageForItems(countItems(business))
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
