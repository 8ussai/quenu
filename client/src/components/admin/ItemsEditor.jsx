import ImageUpload from './ImageUpload.jsx'
import NameFields from './NameFields.jsx'
import { newItem } from './menuParts.js'
import { useLanguage } from '../../i18n.jsx'

// A list of items with an "+ Item" button. Used inside each category,
// and on its own for a menu without categories.
// canAddItems: false when the menu has as many items as its package allows
// upload: passed to ImageUpload for the item photos
function ItemsEditor({ items, onChange, upload, canAddItems = true }) {
  const { t } = useLanguage()

  function updateItem(index, changes) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...changes } : item)))
  }

  function removeItem(index) {
    onChange(items.filter((_, i) => i !== index))
  }

  return (
    <>
      {items.map((item, index) => (
        <div className="item-row" key={item._id || item._key}>
          <ImageUpload small value={item.image} onChange={(image) => updateItem(index, { image })} upload={upload} />

          <div className="item-fields">
            <div className="item-line">
              <NameFields
                label={t('item.name')}
                value={item.name}
                onChange={(name) => updateItem(index, { name })}
              />
              <input
                className="item-price"
                type="number"
                min="0"
                step="0.01"
                placeholder={t('item.price')}
                dir="ltr"
                value={item.price}
                onChange={(e) => updateItem(index, { price: e.target.value })}
                required
              />
            </div>
            <input
              placeholder={t('item.description')}
              value={item.description || ''}
              onChange={(e) => updateItem(index, { description: e.target.value })}
            />
          </div>

          <button type="button" className="icon" onClick={() => removeItem(index)} title={t('item.delete')}>✕</button>
        </div>
      ))}

      <button type="button" className="secondary" onClick={() => onChange([...items, newItem()])} disabled={!canAddItems}>
        {t('cat.addItem')}
      </button>
    </>
  )
}

export default ItemsEditor
