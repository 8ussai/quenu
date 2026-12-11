import CategoriesEditor from './CategoriesEditor.jsx'
import ItemsEditor from './ItemsEditor.jsx'
import { newCategory, newItem } from './menuParts.js'
import { useLanguage } from '../../i18n.jsx'

// The menu part of a form: a "one list / with categories" switch and the editor for it.
// Used by the admin's business form and the owner page.
// menu: { categories, items }, onChange(menu): called with the whole new menu
// upload: passed down to the photo uploads
// canAddItems: false when the menu has as many items as its package allows
function MenuEditor({ menu, onChange, upload, canAddItems }) {
  const { t } = useLanguage()

  // The menu is split into categories when it has at least one
  const hasCategories = menu.categories.length > 0

  // One list -> categories: the items go into a first category, which then needs a name
  function switchToCategories() {
    const first = { ...newCategory(), items: menu.items.length > 0 ? menu.items : [newItem()] }
    onChange({ categories: [first], items: [] })
  }

  // Categories -> one list: all items are kept in order, the category names are dropped
  function switchToOneList() {
    if (!window.confirm(t('menu.confirmOneList'))) return
    onChange({ categories: [], items: menu.categories.flatMap((c) => c.items) })
  }

  return (
    <>
      <div className="segmented menu-kind" role="group" aria-label={t('form.menu')}>
        <button type="button" className={hasCategories ? '' : 'active'} onClick={() => hasCategories && switchToOneList()}>
          {t('menu.oneList')}
        </button>
        <button type="button" className={hasCategories ? 'active' : ''} onClick={() => !hasCategories && switchToCategories()}>
          {t('menu.withCategories')}
        </button>
      </div>

      {hasCategories ? (
        <CategoriesEditor
          categories={menu.categories}
          onChange={(categories) => onChange({ ...menu, categories })}
          upload={upload}
          canAddItems={canAddItems}
        />
      ) : (
        <div className="category-box">
          <ItemsEditor items={menu.items} onChange={(items) => onChange({ ...menu, items })} upload={upload} canAddItems={canAddItems} />
        </div>
      )}
    </>
  )
}

export default MenuEditor
