// Prices come from client/.env and are fixed: the admin only picks a package.
const env = import.meta.env

export const SETUP_PRICE = Number(env.VITE_SETUP_PRICE)

// maxItems: the biggest menu the package is for (null = no limit)
export const packages = [
  { id: 'small', maxItems: 100, installation: Number(env.VITE_SMALL_INSTALLATION), annual: Number(env.VITE_SMALL_ANNUAL) },
  { id: 'medium', maxItems: 500, installation: Number(env.VITE_MEDIUM_INSTALLATION), annual: Number(env.VITE_MEDIUM_ANNUAL) },
  { id: 'large', maxItems: null, installation: Number(env.VITE_LARGE_INSTALLATION), annual: Number(env.VITE_LARGE_ANNUAL) },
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

// Bill lines for a business: setup, installation, and the annual price for each contract year
export function billLines(business) {
  const pack = businessPackage(business)
  const years = business.contract.years || 1
  return [
    { key: 'setup', quantity: 1, price: SETUP_PRICE },
    { key: 'installation', quantity: 1, price: pack.installation },
    { key: 'annual', quantity: years, price: pack.annual },
  ]
}
