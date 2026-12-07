import ImageUpload from './ImageUpload.jsx'

// New categories and items get a temporary _key so React can track them before they have an _id.
function newKey() {
  return crypto.randomUUID()
}

export function newItem() {
  return { _key: newKey(), name: '', price: '', description: '', image: '' }
}

export function newCategory() {
  return { _key: newKey(), name: '', items: [newItem()] }
}

function CategoriesEditor({ categories, onChange }) {
  function updateCategory(index, changes) {
    onChange(categories.map((c, i) => (i === index ? { ...c, ...changes } : c)))
  }

  function removeCategory(index) {
    if (!window.confirm('حذف هذا القسم وكل أصنافه؟')) return
    onChange(categories.filter((_, i) => i !== index))
  }

  function moveCategory(index, step) {
    const target = index + step
    if (target < 0 || target >= categories.length) return
    const copy = [...categories]
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
    onChange(copy)
  }

  function updateItem(categoryIndex, itemIndex, changes) {
    const items = categories[categoryIndex].items.map((item, i) => (i === itemIndex ? { ...item, ...changes } : item))
    updateCategory(categoryIndex, { items })
  }

  function removeItem(categoryIndex, itemIndex) {
    const items = categories[categoryIndex].items.filter((_, i) => i !== itemIndex)
    updateCategory(categoryIndex, { items })
  }

  function addItem(categoryIndex) {
    updateCategory(categoryIndex, { items: [...categories[categoryIndex].items, newItem()] })
  }

  return (
    <div className="categories-editor">
      {categories.map((category, ci) => (
        <div className="category-box" key={category._id || category._key}>
          <div className="category-head">
            <input
              className="category-name"
              placeholder="اسم القسم، مثلاً: المشروبات"
              value={category.name}
              onChange={(e) => updateCategory(ci, { name: e.target.value })}
              required
            />
            <button type="button" className="icon" onClick={() => moveCategory(ci, -1)} disabled={ci === 0} title="لفوق">↑</button>
            <button type="button" className="icon" onClick={() => moveCategory(ci, 1)} disabled={ci === categories.length - 1} title="لتحت">↓</button>
            <button type="button" className="link danger-text" onClick={() => removeCategory(ci)}>حذف القسم</button>
          </div>

          {category.items.map((item, ii) => (
            <div className="item-row" key={item._id || item._key}>
              <ImageUpload small value={item.image} onChange={(image) => updateItem(ci, ii, { image })} />

              <div className="item-fields">
                <div className="item-line">
                  <input
                    placeholder="اسم الصنف"
                    value={item.name}
                    onChange={(e) => updateItem(ci, ii, { name: e.target.value })}
                    required
                  />
                  <input
                    className="item-price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="السعر"
                    dir="ltr"
                    value={item.price}
                    onChange={(e) => updateItem(ci, ii, { price: e.target.value })}
                    required
                  />
                </div>
                <input
                  placeholder="وصف (اختياري)"
                  value={item.description || ''}
                  onChange={(e) => updateItem(ci, ii, { description: e.target.value })}
                />
              </div>

              <button type="button" className="icon" onClick={() => removeItem(ci, ii)} title="حذف الصنف">✕</button>
            </div>
          ))}

          <button type="button" className="secondary" onClick={() => addItem(ci)}>+ صنف</button>
        </div>
      ))}

      <button type="button" className="secondary" onClick={() => onChange([...categories, newCategory()])}>
        + قسم جديد
      </button>
    </div>
  )
}

export default CategoriesEditor
