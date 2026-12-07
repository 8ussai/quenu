import { useState } from 'react'
import { adminFetch } from '../../adminApi.js'
import ImageUpload from './ImageUpload.jsx'
import CategoriesEditor from './CategoriesEditor.jsx'
import { newCategory } from './menuParts.js'

const themes = [
  { id: 'mint', label: 'نعناعي', colors: ['#00B37E', '#DDF5EA'] },
  { id: 'dark', label: 'غامق', colors: ['#121614', '#00B37E'] },
  { id: 'light', label: 'فاتح', colors: ['#FFFFFF', '#F6F8F7'] },
]

// "2026-12-07T00:00:00.000Z" -> "2026-12-07" (the format date inputs use)
function toInputDate(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : ''
}

function addYear(inputDate) {
  const date = new Date(inputDate)
  date.setFullYear(date.getFullYear() + 1)
  return toInputDate(date)
}

function emptyBusiness() {
  const today = toInputDate(new Date())
  return {
    name: '',
    slug: '',
    type: 'restaurant',
    logo: '',
    theme: 'mint',
    owner: { name: '', phone: '', email: '' },
    categories: [newCategory()],
    billing: { fixedPrice: '', installationPerItem: 0, annualPrice: '' },
    contract: { startDate: today, endDate: addYear(today) },
    expiresAt: addYear(today),
  }
}

// Turns a business from the server into form values
function toForm(business) {
  return {
    ...business,
    contract: {
      startDate: toInputDate(business.contract.startDate),
      endDate: toInputDate(business.contract.endDate),
    },
    expiresAt: toInputDate(business.expiresAt),
  }
}

// Only lowercase English letters, numbers and dashes
function cleanSlug(text) {
  return text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

function countItems(categories) {
  return categories.reduce((sum, c) => sum + c.items.length, 0)
}

function BusinessForm({ business, onSaved, onCancel }) {
  const isNew = !business
  const [form, setForm] = useState(isNew ? emptyBusiness() : toForm(business))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set(field, value) {
    setForm({ ...form, [field]: value })
  }

  function setNested(group, field, value) {
    setForm({ ...form, [group]: { ...form[group], [field]: value } })
  }

  // When the contract end date changes, move the expiry date with it if they were the same
  function setEndDate(value) {
    const sameAsEnd = form.expiresAt === form.contract.endDate
    setForm({
      ...form,
      contract: { ...form.contract, endDate: value },
      expiresAt: sameAsEnd ? value : form.expiresAt,
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.logo) return setError('ارفع شعار المشروع.')
    if (form.categories.length === 0) return setError('أضف قسم واحد على الأقل.')

    // remove fields the server doesn't need (_key is only used by React)
    const cleanBody = JSON.parse(JSON.stringify(form, (key, value) => (key === '_key' ? undefined : value)))
    delete cleanBody._id
    delete cleanBody.__v
    delete cleanBody.createdAt
    delete cleanBody.updatedAt

    setSaving(true)
    try {
      const saved = isNew
        ? await adminFetch('/businesses', { method: 'POST', body: cleanBody })
        : await adminFetch(`/businesses/${business._id}`, { method: 'PUT', body: cleanBody })
      onSaved(saved, isNew)
    } catch (err) {
      if (err.status === 409) setError('هذا الرابط مستخدم لمشروع ثاني، اختار رابط غيره.')
      else if (err.message === 'This slug is reserved') setError('هذا الرابط محجوز للموقع، اختار رابط غيره.')
      else setError(`ما قدرنا نحفظ: ${err.message}`)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSaving(false)
    }
  }

  const itemCount = countItems(form.categories)
  const installationTotal = itemCount * Number(form.billing.installationPerItem || 0)

  return (
    <form className="business-form" onSubmit={handleSubmit}>
      <div className="form-title">
        <h1>{isNew ? 'منيو جديد' : `تعديل: ${business.name}`}</h1>
        <button type="button" className="link" onClick={onCancel}>رجوع للقائمة</button>
      </div>

      {error && <p className="error form-error">{error}</p>}

      {/* Business */}
      <section className="card form-section">
        <h2>المشروع</h2>

        <div className="form-grid">
          <label>
            اسم المشروع
            <input value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </label>

          <label>
            النوع
            <select value={form.type} onChange={(e) => set('type', e.target.value)}>
              <option value="restaurant">مطعم</option>
              <option value="market">سوق</option>
            </select>
          </label>

          <label className="full">
            الرابط (بالإنجليزي)
            <div className="slug-input" dir="ltr">
              <span>{window.location.origin}/</span>
              <input
                value={form.slug}
                onChange={(e) => set('slug', cleanSlug(e.target.value))}
                placeholder="al-sham-restaurant"
                required
              />
            </div>
          </label>
        </div>

        <div className="form-row">
          <div>
            <span className="field-label">الشعار</span>
            <ImageUpload value={form.logo} onChange={(logo) => set('logo', logo)} canRemove={false} />
          </div>

          <div>
            <span className="field-label">شكل المنيو</span>
            <div className="theme-picker">
              {themes.map((theme) => (
                <label key={theme.id} className={form.theme === theme.id ? 'theme-option active' : 'theme-option'}>
                  <input
                    type="radio"
                    name="theme"
                    value={theme.id}
                    checked={form.theme === theme.id}
                    onChange={() => set('theme', theme.id)}
                  />
                  <span className="theme-swatch">
                    {theme.colors.map((color) => <span key={color} style={{ background: color }} />)}
                  </span>
                  {theme.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Owner */}
      <section className="card form-section">
        <h2>صاحب المشروع</h2>
        <div className="form-grid">
          <label>
            الاسم
            <input value={form.owner.name} onChange={(e) => setNested('owner', 'name', e.target.value)} required />
          </label>
          <label>
            الهاتف
            <input type="tel" dir="ltr" value={form.owner.phone} onChange={(e) => setNested('owner', 'phone', e.target.value)} required />
          </label>
          <label>
            البريد الإلكتروني
            <input type="email" dir="ltr" value={form.owner.email} onChange={(e) => setNested('owner', 'email', e.target.value)} required />
          </label>
        </div>
      </section>

      {/* Menu */}
      <section className="card form-section">
        <h2>المنيو <span className="muted">({itemCount} صنف)</span></h2>
        <CategoriesEditor categories={form.categories} onChange={(categories) => set('categories', categories)} />
      </section>

      {/* Billing */}
      <section className="card form-section">
        <h2>الأسعار</h2>
        <div className="form-grid three">
          <label>
            السعر الثابت
            <input type="number" min="0" step="0.01" dir="ltr" value={form.billing.fixedPrice} onChange={(e) => setNested('billing', 'fixedPrice', e.target.value)} required />
          </label>
          <label>
            التركيب لكل صنف (اختياري)
            <input type="number" min="0" step="0.01" dir="ltr" value={form.billing.installationPerItem} onChange={(e) => setNested('billing', 'installationPerItem', e.target.value)} />
          </label>
          <label>
            الاشتراك السنوي
            <input type="number" min="0" step="0.01" dir="ltr" value={form.billing.annualPrice} onChange={(e) => setNested('billing', 'annualPrice', e.target.value)} required />
          </label>
        </div>
        {installationTotal > 0 && (
          <p className="muted">سعر التركيب: {itemCount} صنف × {form.billing.installationPerItem} = {installationTotal.toFixed(2)}</p>
        )}
      </section>

      {/* Contract */}
      <section className="card form-section">
        <h2>العقد والصلاحية</h2>
        <div className="form-grid three">
          <label>
            بداية العقد
            <input type="date" value={form.contract.startDate} onChange={(e) => setNested('contract', 'startDate', e.target.value)} required />
          </label>
          <label>
            نهاية العقد
            <input type="date" value={form.contract.endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </label>
          <label>
            المنيو شغّال لغاية
            <input type="date" value={form.expiresAt} onChange={(e) => set('expiresAt', e.target.value)} required />
          </label>
        </div>
        <p className="muted">بعد هذا التاريخ بتختفي المنيو وبتظهر رسالة "انتهت الصلاحية".</p>
      </section>

      <div className="form-actions">
        <button type="submit" disabled={saving}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        <button type="button" className="secondary" onClick={onCancel}>إلغاء</button>
      </div>
    </form>
  )
}

export default BusinessForm
