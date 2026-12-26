import { symbolFor } from '../../assets.js'
import { hasName } from './menuParts.js'

// Items for the preview of a new menu, until it has its own
const SAMPLE_CATEGORIES = [
  {
    _id: 'sample-1',
    name: { ar: 'مشروبات', en: 'Drinks' },
    items: [
      { _id: 'sample-coffee', name: { ar: 'كابتشينو', en: 'Cappuccino' }, price: 2.25, image: '/preview/coffee.svg' },
      { _id: 'sample-iced', name: { ar: 'آيس لاتيه', en: 'Iced latte' }, price: 2.75, image: '/preview/iced.svg' },
      { _id: 'sample-tea', name: { ar: 'شاي بالنعنع', en: 'Mint tea' }, price: 1 },
    ],
  },
  {
    _id: 'sample-2',
    name: { ar: 'مخبوزات', en: 'Bakery' },
    items: [
      { _id: 'sample-croissant', name: { ar: 'كرواسون', en: 'Croissant' }, price: 1.5, image: '/preview/croissant.svg' },
      { _id: 'sample-kaak', name: { ar: 'كعك بالسمسم', en: 'Sesame kaak' }, price: 0.5 },
    ],
  },
]

// The form's values as a business the menu can show, even when the form is not finished.
// placeholderName: shown until the business has a name.
export function previewBusiness(form, placeholderName) {
  const named = (items) => items.filter((item) => hasName(item.name))
  const items = named(form.items)
  const categories = form.categories
    .map((category) => ({ ...category, items: named(category.items) }))
    .filter((category) => category.items.length > 0)
  const isSample = items.length === 0 && categories.length === 0

  return {
    isSample,
    business: {
      name: hasName(form.name) ? form.name : { ar: placeholderName, en: placeholderName },
      slug: form.slug,
      type: form.type,
      logo: form.logo || symbolFor(),
      theme: form.theme,
      design: form.design,
      instagram: form.instagram,
      categories: isSample ? SAMPLE_CATEGORIES : categories,
      items,
    },
  }
}
