import { useState } from 'react'
import { adminFetch } from '../../adminApi.js'
import { useLanguage } from '../../i18n.jsx'
import { formatDate, formatPrice } from '../../config.js'
import { DEFAULT_COLOR, menuThemeStyle, themeColor } from '../../menuTheme.js'
import { SETUP_PRICE, billLines, packageForItems, packages } from '../../prices.js'
import ImageUpload from './ImageUpload.jsx'
import CategoriesEditor from './CategoriesEditor.jsx'
import { newCategory } from './menuParts.js'

// Quick picks from the brand palette; any other colour can be chosen too
const presetColors = ['#00B37E', '#007A55', '#121614', '#5C6662', '#DDF5EA', '#F6F8F7']
const yearOptions = [1, 2, 3, 4, 5]

// "2026-12-07T00:00:00.000Z" -> "2026-12-07" (the format date inputs use)
function toInputDate(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : ''
}

// The contract ends the given number of years after it starts
function endDate(startDate, years) {
  const date = new Date(startDate)
  date.setFullYear(date.getFullYear() + Number(years))
  return toInputDate(date)
}

function emptyBusiness() {
  return {
    name: '',
    slug: '',
    type: 'restaurant',
    logo: '',
    theme: DEFAULT_COLOR,
    owner: { name: '', phone: '', email: '' },
    categories: [newCategory()],
    billing: { package: 'small' },
    contract: { startDate: toInputDate(new Date()), years: 1 },
  }
}

// Number of whole years between two dates (for menus saved before "years" existed)
function yearsBetween(start, end) {
  return Math.max(1, Math.round((new Date(end) - new Date(start)) / (365.25 * 24 * 60 * 60 * 1000)))
}

// Turns a business from the server into form values
function toForm(business) {
  return {
    ...business,
    theme: themeColor(business.theme),
    billing: { package: business.billing.package || 'small' },
    contract: {
      startDate: toInputDate(business.contract.startDate),
      years: business.contract.years || yearsBetween(business.contract.startDate, business.contract.endDate),
    },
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
  const { t, lang } = useLanguage()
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

  const contractEnd = endDate(form.contract.startDate, form.contract.years)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.logo) return setError(t('form.errorLogo'))
    if (form.categories.length === 0) return setError(t('form.errorCategory'))

    // remove fields the server doesn't need (_key is only used by React)
    const cleanBody = JSON.parse(JSON.stringify(form, (key, value) => (key === '_key' ? undefined : value)))
    delete cleanBody._id
    delete cleanBody.__v
    delete cleanBody.createdAt
    delete cleanBody.updatedAt
    // the end date and expiry come from the start date and the number of years
    cleanBody.contract.endDate = contractEnd
    cleanBody.expiresAt = contractEnd

    setSaving(true)
    try {
      const saved = isNew
        ? await adminFetch('/businesses', { method: 'POST', body: cleanBody })
        : await adminFetch(`/businesses/${business._id}`, { method: 'PUT', body: cleanBody })
      onSaved(saved, isNew)
    } catch (err) {
      if (err.status === 409) setError(t('form.errorSlugTaken'))
      else if (err.message === 'This slug is reserved') setError(t('form.errorSlugReserved'))
      else setError(t('form.errorSave', { message: err.message }))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSaving(false)
    }
  }

  const itemCount = countItems(form.categories)
  const fittingPackage = packageForItems(itemCount)
  const billTotal = billLines(form).reduce((sum, line) => sum + line.quantity * line.price, 0)

  return (
    <form className="business-form" onSubmit={handleSubmit}>
      <div className="form-title">
        <h1>{isNew ? t('form.newTitle') : t('form.editTitle', { name: business.name })}</h1>
        <button type="button" className="link" onClick={onCancel}>{t('form.back')}</button>
      </div>

      {error && <p className="error form-error">{error}</p>}

      {/* Business */}
      <section className="card form-section">
        <h2>{t('form.business')}</h2>

        <div className="form-grid">
          <label>
            {t('form.name')}
            <input value={form.name} onChange={(e) => set('name', e.target.value)} required />
          </label>

          <label>
            {t('form.type')}
            <select value={form.type} onChange={(e) => set('type', e.target.value)}>
              <option value="restaurant">{t('type.restaurant')}</option>
              <option value="market">{t('type.market')}</option>
            </select>
          </label>

          <label className="full">
            {t('form.slug')}
            <div className="slug-input" dir="ltr">
              <span>{window.location.host}/</span>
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
            <span className="field-label">{t('form.logo')}</span>
            <ImageUpload value={form.logo} onChange={(logo) => set('logo', logo)} canRemove={false} />
          </div>

          <div className="color-field">
            <span className="field-label">{t('form.color')}</span>
            <div className="color-picker">
              {presetColors.map((color) => (
                <button
                  type="button"
                  key={color}
                  className={form.theme.toLowerCase() === color.toLowerCase() ? 'color-dot active' : 'color-dot'}
                  style={{ background: color }}
                  onClick={() => set('theme', color)}
                  title={color}
                />
              ))}
              <label className="color-custom" title={t('form.colorCustom')}>
                <input type="color" value={form.theme} onChange={(e) => set('theme', e.target.value)} />
              </label>
              <bdi className="muted color-code">{form.theme.toUpperCase()}</bdi>
            </div>

            {/* how the menu's top looks on phones in light and dark mode */}
            <div className="theme-previews" style={menuThemeStyle(form.theme)}>
              <div className="theme-preview light">
                <div className="theme-preview-header">{form.name || t('form.name')}</div>
                <div className="theme-preview-item"><span /><b>{formatPrice(3.5, lang)}</b></div>
                <small>{t('theme.light')}</small>
              </div>
              <div className="theme-preview dark">
                <div className="theme-preview-header">{form.name || t('form.name')}</div>
                <div className="theme-preview-item"><span /><b>{formatPrice(3.5, lang)}</b></div>
                <small>{t('theme.dark')}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Owner */}
      <section className="card form-section">
        <h2>{t('form.owner')}</h2>
        <div className="form-grid">
          <label>
            {t('form.ownerName')}
            <input value={form.owner.name} onChange={(e) => setNested('owner', 'name', e.target.value)} required />
          </label>
          <label>
            {t('form.phone')}
            <input type="tel" dir="ltr" value={form.owner.phone} onChange={(e) => setNested('owner', 'phone', e.target.value)} required />
          </label>
          <label>
            {t('form.email')}
            <input type="email" dir="ltr" value={form.owner.email} onChange={(e) => setNested('owner', 'email', e.target.value)} required />
          </label>
        </div>
      </section>

      {/* Menu */}
      <section className="card form-section">
        <h2>{t('form.menu')} <span className="muted">{t('form.itemCount', { count: itemCount })}</span></h2>
        <CategoriesEditor categories={form.categories} onChange={(categories) => set('categories', categories)} />
      </section>

      {/* Package: the prices are fixed in client/.env */}
      <section className="card form-section">
        <h2>{t('form.package')}</h2>
        <div className="packages">
          {packages.map((pack) => (
            <label key={pack.id} className={form.billing.package === pack.id ? 'package active' : 'package'}>
              <input
                type="radio"
                name="package"
                checked={form.billing.package === pack.id}
                onChange={() => setNested('billing', 'package', pack.id)}
              />
              <strong>{t(`package.${pack.id}`)}</strong>
              <span className="muted">{t(`package.${pack.id}Items`)}</span>
              <span className="package-price">{t('package.annual', { price: formatPrice(pack.annual, lang) })}</span>
              <span className="muted">{t('package.installation', { price: formatPrice(pack.installation, lang) })}</span>
              {pack.id === fittingPackage.id && <span className="package-fits">{t('package.fits', { count: itemCount })}</span>}
            </label>
          ))}
        </div>
        <p className="muted">
          {t('form.setupPrice', { price: formatPrice(SETUP_PRICE, lang) })} · {t('form.billTotal', { total: formatPrice(billTotal, lang) })}
        </p>
      </section>

      {/* Contract */}
      <section className="card form-section">
        <h2>{t('form.contract')}</h2>
        <div className="form-grid three">
          <label>
            {t('form.startDate')}
            <input type="date" value={form.contract.startDate} onChange={(e) => setNested('contract', 'startDate', e.target.value)} required />
          </label>
          <label>
            {t('form.years')}
            <select value={form.contract.years} onChange={(e) => setNested('contract', 'years', Number(e.target.value))}>
              {yearOptions.map((n) => (
                <option key={n} value={n}>
                  {n === 1 ? t('years.one') : n === 2 ? t('years.two') : t('years.many', { n })}
                </option>
              ))}
            </select>
          </label>
          <div className="contract-end">
            <span className="field-label">{t('form.endDate')}</span>
            <strong>{form.contract.startDate ? formatDate(contractEnd, lang) : '-'}</strong>
          </div>
        </div>
        <p className="muted">{t('form.expiryHint')}</p>
      </section>

      <div className="form-actions frosted">
        <button type="submit" disabled={saving}>{saving ? t('form.saving') : t('form.save')}</button>
        <button type="button" className="secondary" onClick={onCancel}>{t('cancel')}</button>
      </div>
    </form>
  )
}

export default BusinessForm
