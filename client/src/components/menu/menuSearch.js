// Finding items in a menu, in Arabic or English.

// Makes spellings that people mix up the same: "أرز" and "ارز", "قهوة" and "قهوه"
export function normalize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '') // vowel marks and stretched letters
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim()
}

// The menu as a list of sections. A menu without categories is one section without a name.
export function menuSections(business) {
  const categories = business.categories || []
  const items = business.items || []
  if (categories.length > 0) {
    return categories.map((category) => ({ id: category._id || category._key, name: category.name, items: category.items || [] }))
  }
  return items.length > 0 ? [{ id: 'all', name: null, items }] : []
}

// Only the items that match, and only the sections that still have items
export function searchSections(sections, query) {
  const wanted = normalize(query)
  if (!wanted) return sections

  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(({ name, description }) =>
        [name?.ar, name?.en, description].some((text) => normalize(text).includes(wanted)),
      ),
    }))
    .filter((section) => section.items.length > 0)
}
