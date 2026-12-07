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
