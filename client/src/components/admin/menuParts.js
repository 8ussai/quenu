import { localName } from '../../format.js'

// Empty categories and items for the menu editor.
// New ones get a temporary _key so React can track them before they have an _id.

function newKey() {
  return crypto.randomUUID()
}

export function newItem() {
  return { _key: newKey(), name: { ar: '', en: '' }, price: '', description: '', image: '' }
}

export function newCategory() {
  return { _key: newKey(), name: { ar: '', en: '' }, items: [newItem()] }
}

// A deep copy without the _key fields, ready to send to the server
export function withoutReactKeys(value) {
  return JSON.parse(JSON.stringify(value, (key, field) => (key === '_key' ? undefined : field)))
}

// A name needs Arabic or English (or both)
export function hasName(name) {
  return Boolean(name?.ar?.trim() || name?.en?.trim())
}

// The first category or item without a name as an error message, or '' if all have names
export function menuNameError(menu, t, lang) {
  if (menu.items.some((item) => !hasName(item.name))) return t('form.errorListItemName')
  for (const [index, category] of menu.categories.entries()) {
    if (!hasName(category.name)) return t('form.errorCategoryName', { number: index + 1 })
    if (category.items.some((item) => !hasName(item.name))) {
      return t('form.errorItemName', { category: localName(category.name, lang) })
    }
  }
  return ''
}
