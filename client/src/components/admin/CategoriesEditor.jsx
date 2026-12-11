import NameFields from './NameFields.jsx'
import ItemsEditor from './ItemsEditor.jsx'
import { newCategory } from './menuParts.js'
import { useLanguage } from '../../i18n.jsx'

// canAddItems: false when the menu has as many items as its package allows
function CategoriesEditor({ categories, onChange, upload, canAddItems = true }) {
  const { t } = useLanguage()

  function updateCategory(index, changes) {
    onChange(categories.map((c, i) => (i === index ? { ...c, ...changes } : c)))
  }

  function removeCategory(index) {
    if (!window.confirm(t('cat.confirmDelete'))) return
    onChange(categories.filter((_, i) => i !== index))
  }

  function moveCategory(index, step) {
    const target = index + step
    if (target < 0 || target >= categories.length) return
    const copy = [...categories]
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
    onChange(copy)
  }

  return (
    <div className="categories-editor">
      {categories.map((category, ci) => (
        <div className="category-box" key={category._id || category._key}>
          <div className="category-head">
            <NameFields
              className="category-name"
              label={t('cat.name')}
              value={category.name}
              onChange={(name) => updateCategory(ci, { name })}
            />
            <button type="button" className="icon" onClick={() => moveCategory(ci, -1)} disabled={ci === 0} title={t('cat.up')}>↑</button>
            <button type="button" className="icon" onClick={() => moveCategory(ci, 1)} disabled={ci === categories.length - 1} title={t('cat.down')}>↓</button>
            <button type="button" className="link danger-text" onClick={() => removeCategory(ci)}>{t('cat.delete')}</button>
          </div>

          <ItemsEditor
            items={category.items}
            onChange={(items) => updateCategory(ci, { items })}
            upload={upload}
            canAddItems={canAddItems}
          />
        </div>
      ))}

      {/* a new category comes with one empty item, so it also counts toward the limit */}
      <button
        type="button"
        className="secondary"
        onClick={() => onChange([...categories, newCategory()])}
        disabled={!canAddItems}
      >
        {t('cat.add')}
      </button>
    </div>
  )
}

export default CategoriesEditor
