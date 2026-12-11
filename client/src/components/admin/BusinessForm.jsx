import { useState } from 'react'
import { adminFetch, uploadImage } from '../../adminApi.js'
import { useLanguage } from '../../i18n.jsx'
import { formatDate, formatPrice, localName, onlyPhone } from '../../config.js'
import { DEFAULT_COLOR, menuThemeStyle, themeColor } from '../../menuTheme.js'
import { SETUP_PRICE, billLines, countItems, hasService, packageForItems, packages } from '../../prices.js'
import ImageUpload from './ImageUpload.jsx'
import NameFields from './NameFields.jsx'
import CategoriesEditor from './CategoriesEditor.jsx'
import ItemsEditor from './ItemsEditor.jsx'
import { newCategory, newItem } from './menuParts.js'

// Quick picks from the brand palette; any other colour can be chosen too
const presetColors = ['#0F5C45', '#F28C28', '#121614', '#5C6662', '#E3F0EB', '#F6F8F7']
const yearOptions = [1, 2, 3, 4, 5]

// "2026-12-07T00:00:00.000Z" -> "2026-12-07" (the format date inputs use)
function toInputDate(date) {
  return date ? new Date(date).toISOString().slice(0, 10) : ''
}

// Today on the admin's own calendar, like "2026-12-09".
// (toISOString would give the UTC date, which is still yesterday in Jordan until 3 am.)
function todayInputDate() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// The contract ends the given number of years after it starts.
// "2026-12-07" is read as midnight UTC, so the years are added in UTC too.
function endDate(startDate, years) {
  const date = new Date(startDate)
  date.setUTCFullYear(date.getUTCFullYear() + Number(years))
  return toInputDate(date)
}

function emptyBusiness() {
  return {
    name: { ar: '', en: '' },
    slug: '',
    type: 'restaurant',
    logo: '',
    theme: DEFAULT_COLOR,
    instagram: '',
    owner: { name: '', phone: '', email: '' },
    // a menu has categories (each with items) OR one plain list of items, never both
    categories: [],
    items: [newItem()],
    billing: { package: 'small', photosAndPrices: true },
    contract: { startDate: todayInputDate(), years: 1 },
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
    categories: business.categories || [],
    items: business.items || [],
    theme: themeColor(business.theme),
    instagram: business.instagram || '',
    billing: { package: business.billing.package || 'small', photosAndPrices: hasService(business) },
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

// Keeps only the Instagram username: "@qu.enu" or "https://www.instagram.com/qu.enu/" -> "qu.enu"
function cleanInstagram(text) {
  const handle = text.trim().replace(/^.*instagram\.com\//i, '').split(/[/?#]/)[0]
  return handle.toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 30)
}

// A name needs Arabic or English (or both)
function hasName(name) {
  return Boolean(name?.ar?.trim() || name?.en?.trim())
}

// The first missing name in the form as an error message, or '' if all names are there
function missingNameError(form, t, lang) {
  if (!hasName(form.name)) return t('form.errorName')
  if (form.items.some((item) => !hasName(item.name))) return t('form.errorListItemName')
  for (const [index, category] of form.categories.entries()) {
    if (!hasName(category.name)) return t('form.errorCategoryName', { number: index + 1 })
    if (category.items.some((item) => !hasName(item.name))) {
      return t('form.errorItemName', { category: localName(category.name, lang) })
    }
  }
  return ''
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

  // The package limit: the chosen package allows up to maxItems items (null = no limit)
  const itemCount = countItems(form)
  const fittingPackage = packageForItems(itemCount)
  const chosenPackage = packages.find((p) => p.id === form.billing.package)
  const maxItems = chosenPackage.maxItems
  const canAddItems = maxItems === null || itemCount < maxItems
  const tooManyItems = maxItems !== null && itemCount > maxItems
  const packageName = t(`package.${chosenPackage.id}`)

  // The menu is split into categories when it has at least one
  const hasCategories = form.categories.length > 0

  // One list -> categories: the items go into a first category, which then needs a name
  function switchToCategories() {
    const first = { ...newCategory(), items: form.items.length > 0 ? form.items : [newItem()] }
    setForm({ ...form, categories: [first], items: [] })
  }

  // Categories -> one list: all items are kept in order, the category names are dropped
  function switchToOneList() {
    if (!window.confirm(t('menu.confirmOneList'))) return
    setForm({ ...form, categories: [], items: form.categories.flatMap((c) => c.items) })
  }

  // shows an error at the top of the form
  function showError(message) {
    setError(message)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const nameError = missingNameError(form, t, lang)
    if (nameError) return showError(nameError)
    if (!form.logo) return showError(t('form.errorLogo'))
    if (itemCount === 0) return showError(t('form.errorNoItems'))
    if (tooManyItems) {
      return showError(t('form.errorTooMany', { count: itemCount, package: packageName, max: maxItems }))
    }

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
      if (err.status === 409) showError(t('form.errorSlugTaken'))
      else if (err.message === 'This slug is reserved') showError(t('form.errorSlugReserved'))
      else if (err.message === 'Too many items for this package') {
        showError(t('form.errorTooMany', { count: itemCount, package: packageName, max: maxItems }))
      } else showError(t('form.errorSave', { message: err.message }))
    } finally {
      setSaving(false)
    }
  }

  const billTotal = billLines(form).reduce((sum, line) => sum + line.quantity * line.price, 0)

  return (
    <form className="business-form" onSubmit={handleSubmit}>
      <div className="form-title">
        <h1>{isNew ? t('form.newTitle') : t('form.editTitle', { name: localName(business.name, lang) })}</h1>
        <button type="button" className="link" onClick={onCancel}>{t('form.back')}</button>
      </div>

      {error && <p className="error form-error">{error}</p>}

      {/* Business */}
      <section className="card form-section">
        <h2>{t('form.business')}</h2>

        <div className="form-grid">
          <div>
            <span className="field-label">{t('form.name')}</span>
            <NameFields label={t('form.name')} value={form.name} onChange={(name) => set('name', name)} />
          </div>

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

          <label className="full">
            {t('form.instagram')}
            <div className="slug-input" dir="ltr">
              <span>@</span>
              <input
                value={form.instagram}
                onChange={(e) => set('instagram', cleanInstagram(e.target.value))}
                placeholder="al.sham.restaurant"
              />
            </div>
          </label>
        </div>

        <div className="form-row">
          <div>
            <span className="field-label">{t('form.logo')}</span>
            <ImageUpload value={form.logo} onChange={(logo) => set('logo', logo)} upload={uploadImage} canRemove={false} />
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
                <div className="theme-preview-header">{localName(form.name, lang) || t('form.name')}</div>
                <div className="theme-preview-item"><span /><b>{formatPrice(3.5, lang)}</b></div>
                <small>{t('theme.light')}</small>
              </div>
              <div className="theme-preview dark">
                <div className="theme-preview-header">{localName(form.name, lang) || t('form.name')}</div>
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
            <input type="tel" inputMode="tel" dir="ltr" value={form.owner.phone} onChange={(e) => setNested('owner', 'phone', onlyPhone(e.target.value))} required />
          </label>
          <label>
            {t('form.email')}
            <input type="email" dir="ltr" value={form.owner.email} onChange={(e) => setNested('owner', 'email', e.target.value)} required />
          </label>
        </div>
      </section>

      {/* Menu */}
      <section className="card form-section">
        <h2>
          {t('form.menu')}{' '}
          <span className={tooManyItems ? 'danger-text' : 'muted'}>
            {maxItems === null
              ? t('form.itemCount', { count: itemCount })
              : t('form.itemCountOf', { count: itemCount, max: maxItems })}
          </span>
        </h2>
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
            categories={form.categories}
            onChange={(categories) => set('categories', categories)}
            upload={uploadImage}
            canAddItems={canAddItems}
          />
        ) : (
          <div className="category-box">
            <ItemsEditor items={form.items} onChange={(items) => set('items', items)} upload={uploadImage} canAddItems={canAddItems} />
          </div>
        )}
        {!canAddItems && (
          <p className={tooManyItems ? 'error limit-note' : 'muted limit-note'}>
            {tooManyItems
              ? t('form.errorTooMany', { count: itemCount, package: packageName, max: maxItems })
              : t('package.limitReached', { package: packageName, max: maxItems })}
          </p>
        )}
      </section>

      {/* Package: the prices are fixed in client/.env */}
      <section className="card form-section">
        <h2>{t('form.package')}</h2>
        <div className="packages">
          {packages.map((pack) => {
            // a package smaller than the menu can't be chosen
            const tooSmall = pack.maxItems !== null && itemCount > pack.maxItems
            const classes = ['package', form.billing.package === pack.id && 'active', tooSmall && 'too-small']
            return (
              <label key={pack.id} className={classes.filter(Boolean).join(' ')}>
                <input
                  type="radio"
                  name="package"
                  checked={form.billing.package === pack.id}
                  disabled={tooSmall}
                  onChange={() => setNested('billing', 'package', pack.id)}
                />
                <strong>{t(`package.${pack.id}`)}</strong>
                <span className="muted">{t(`package.${pack.id}Items`)}</span>
                <span className="package-price">{t('package.annual', { price: formatPrice(pack.annual, lang) })}</span>
                <span className="muted">{t('package.service', { price: formatPrice(pack.service, lang) })}</span>
                {pack.id === fittingPackage.id && <span className="package-fits">{t('package.fits', { count: itemCount })}</span>}
                {tooSmall && <span className="package-too-small">{t('package.tooSmall', { count: itemCount })}</span>}
              </label>
            )
          })}
        </div>
        {/* Optional: left off the bill when the business brings its own photos and prices */}
        <label className="optional-fee">
          <input
            type="checkbox"
            checked={form.billing.photosAndPrices}
            onChange={(e) => setNested('billing', 'photosAndPrices', e.target.checked)}
          />
          <span>
            <strong>{t('form.service', { price: formatPrice(chosenPackage.service, lang) })}</strong>
            <span className="muted">{t('form.serviceHint')}</span>
          </span>
        </label>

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
