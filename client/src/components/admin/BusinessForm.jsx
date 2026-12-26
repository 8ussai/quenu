import { useState } from 'react'
import { adminApi } from '../../adminApi.js'
import { localName } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'
import { countItems, packageById, packageLimit } from '../../prices.js'
import BusinessSection from './BusinessSection.jsx'
import ContractSection from './ContractSection.jsx'
import DesignSection from './DesignSection.jsx'
import MenuEditor from './MenuEditor.jsx'
import { ItemCount, LimitNote } from './MenuLimit.jsx'
import OwnerSection from './OwnerSection.jsx'
import PackageSection from './PackageSection.jsx'
import { emptyBusiness, toForm, toServerBusiness } from './businessFormValues.js'
import { hasName, menuNameError } from './menuParts.js'

// The admin's form for a new business (business = null) or for editing one
function BusinessForm({ business, onSaved, onCancel }) {
  const { t, lang } = useLanguage()
  const isNew = !business
  const [form, setForm] = useState(() => (isNew ? emptyBusiness() : toForm(business)))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // These start from the latest form, so an upload that ends late doesn't undo newer changes
  function change(fields) {
    setForm((latest) => ({ ...latest, ...fields }))
  }

  function changeDesign(fields) {
    setForm((latest) => ({ ...latest, design: { ...latest.design, ...fields } }))
  }

  function set(field, value) {
    change({ [field]: value })
  }

  const itemCount = countItems(form)
  const chosenPackage = packageById(form.billing.package)
  const maxItems = chosenPackage.maxItems
  const { canAddItems, tooManyItems } = packageLimit(itemCount, maxItems)
  const packageName = t(`package.${chosenPackage.id}`)
  const tooManyText = t('form.errorTooMany', { count: itemCount, package: packageName, max: maxItems })

  // The first problem the admin must fix before saving, or '' when there is none
  function formError() {
    if (!hasName(form.name)) return t('form.errorName')
    const menuError = menuNameError(form, t, lang)
    if (menuError) return menuError
    if (!form.logo) return t('form.errorLogo')
    if (form.design.header === 'cover' && !form.design.cover) return t('form.errorCover')
    if (itemCount === 0) return t('form.errorNoItems')
    if (tooManyItems) return tooManyText
    return ''
  }

  function saveErrorMessage(err) {
    switch (err.code) {
      case 'SLUG_TAKEN': return t('form.errorSlugTaken')
      case 'SLUG_RESERVED': return t('form.errorSlugReserved')
      case 'TOO_MANY_ITEMS': return tooManyText
      default: return t('form.errorSave', { message: err.message })
    }
  }

  // shows an error at the top of the form
  function showError(message) {
    setError(message)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const problem = formError()
    if (problem) return showError(problem)

    setSaving(true)
    try {
      const body = toServerBusiness(form)
      const saved = isNew
        ? await adminApi.request('/businesses', { method: 'POST', body })
        : await adminApi.request(`/businesses/${business._id}`, { method: 'PUT', body })
      onSaved(saved, isNew)
    } catch (err) {
      showError(saveErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="business-form" onSubmit={handleSubmit}>
      <div className="form-title">
        <h1>{isNew ? t('form.newTitle') : t('form.editTitle', { name: localName(business.name, lang) })}</h1>
        <button type="button" className="link" onClick={onCancel}>{t('form.back')}</button>
      </div>

      {error && <p className="error form-error">{error}</p>}

      <BusinessSection form={form} set={set} />

      <OwnerSection owner={form.owner} onChange={(owner) => set('owner', owner)} />

      <section className="card form-section">
        <h2>
          {t('form.menu')} <ItemCount count={itemCount} max={maxItems} tooMany={tooManyItems} />
        </h2>
        <MenuEditor
          menu={{ categories: form.categories, items: form.items }}
          onChange={change}
          upload={adminApi.uploadImage}
          canAddItems={canAddItems}
        />
        {!canAddItems && (
          <LimitNote
            tooMany={tooManyItems}
            tooManyText={tooManyText}
            limitReachedText={t('package.limitReached', { package: packageName, max: maxItems })}
          />
        )}
      </section>

      <DesignSection form={form} onChange={change} onDesignChange={changeDesign} />

      <PackageSection form={form} itemCount={itemCount} onChange={(billing) => set('billing', billing)} />

      <ContractSection contract={form.contract} onChange={(contract) => set('contract', contract)} />

      <div className="form-actions frosted">
        <button type="submit" disabled={saving}>{saving ? t('form.saving') : t('form.save')}</button>
        <button type="button" className="secondary" onClick={onCancel}>{t('cancel')}</button>
      </div>
    </form>
  )
}

export default BusinessForm
