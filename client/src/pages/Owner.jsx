import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import LoginForm from '../components/admin/LoginForm.jsx'
import MenuEditor from '../components/admin/MenuEditor.jsx'
import { ItemCount, LimitNote } from '../components/admin/MenuLimit.jsx'
import MenuMessage from '../components/MenuMessage.jsx'
import MenuNotFound from '../components/MenuNotFound.jsx'
import { menuNameError, withoutReactKeys } from '../components/admin/menuParts.js'
import { localName } from '../format.js'
import { useBusiness, useDocumentTitle } from '../hooks.js'
import { useLanguage } from '../i18n.jsx'
import { ownerApi } from '../ownerApi.js'
import { countItems, packageById, packageLimit } from '../prices.js'
import './Admin.css'
import './BusinessMenu.css'
import './Owner.css'

function menuFrom(data) {
  return { categories: data.categories || [], items: data.items || [] }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Asks the browser to warn before leaving the page while active is true
function useLeaveWarning(active) {
  useEffect(() => {
    if (!active) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [active])
}

// The menu editor once the owner is logged in.
// Only the categories and items can be changed here; the rest stays with the admin.
// onStop('expired' | 'error'): the page can't go on and shows a message instead
function OwnerMenuForm({ api, business, onStop, onChangedChange }) {
  const { t, lang } = useLanguage()
  const [menu, setMenu] = useState(null) // { categories, items }
  const [packageId, setPackageId] = useState('small')
  const [changed, setChanged] = useState(false) // true when there are unsaved changes
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.request('/menu')
      .then((data) => {
        setMenu(menuFrom(data))
        setPackageId(data.package)
      })
      .catch((err) => onStop(err.code === 'EXPIRED' ? 'expired' : 'error'))
  }, [api, onStop])

  function markChanged(value) {
    setChanged(value)
    onChangedChange(value)
  }

  if (!menu) {
    return <p className="muted">{t('loading')}</p>
  }

  const itemCount = countItems(menu)
  const maxItems = packageById(packageId)?.maxItems ?? null
  const { canAddItems, tooManyItems } = packageLimit(itemCount, maxItems)
  const tooManyText = t('owner.errorTooMany', { count: itemCount, max: maxItems })

  function changeMenu(newMenu) {
    setMenu(newMenu)
    markChanged(true)
    setSaved(false)
  }

  // The first problem the owner must fix before saving, or '' when there is none
  function menuError() {
    const nameError = menuNameError(menu, t, lang)
    if (nameError) return nameError
    if (itemCount === 0) return t('form.errorNoItems')
    if (tooManyItems) return tooManyText
    return ''
  }

  function showError(message) {
    setError(message)
    scrollToTop()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaved(false)
    const problem = menuError()
    if (problem) return showError(problem)

    setSaving(true)
    try {
      const data = await api.request('/menu', { method: 'PUT', body: withoutReactKeys(menu) })
      setMenu(menuFrom(data))
      markChanged(false)
      setSaved(true)
    } catch (err) {
      if (err.code === 'EXPIRED') onStop('expired')
      else if (err.code === 'TOO_MANY_ITEMS') showError(tooManyText)
      else showError(t('form.errorSave', { message: err.message }))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="business-form" onSubmit={handleSubmit}>
      <div className="form-title owner-title">
        <img src={business.logo} alt="" className="owner-logo" />
        <div>
          <h1>{localName(business.name, lang)}</h1>
          <p className="muted">{t('owner.hint')}</p>
        </div>
      </div>

      {error && <p className="error form-error">{error}</p>}

      <section className="card form-section">
        <h2>
          {t('form.menu')} <ItemCount count={itemCount} max={maxItems} tooMany={tooManyItems} />
        </h2>
        <MenuEditor menu={menu} onChange={changeMenu} upload={api.uploadImage} canAddItems={canAddItems} />
        {!canAddItems && (
          <LimitNote
            tooMany={tooManyItems}
            tooManyText={tooManyText}
            limitReachedText={t('owner.limitReached', { max: maxItems })}
          />
        )}
      </section>

      <div className="form-actions frosted">
        <button type="submit" disabled={saving || !changed}>{saving ? t('form.saving') : t('form.save')}</button>
        {changed && <span className="muted">{t('owner.unsaved')}</span>}
        {saved && <span className="owner-saved">{t('owner.saved')}</span>}
      </div>
    </form>
  )
}

// /:slug/owner: the business owner logs in with their email and edits their own menu
function Owner() {
  const { slug } = useParams()
  const { t, lang } = useLanguage()
  const api = useMemo(() => ownerApi(slug), [slug])
  const { business, status } = useBusiness(slug)
  const [loggedIn, setLoggedIn] = useState(() => Boolean(api.getEmail()))
  const [stopped, setStopped] = useState(null) // 'expired' or 'error' when the menu editor had to stop
  const [changed, setChanged] = useState(false)
  const name = business ? localName(business.name, lang) : ''

  useDocumentTitle(name && t('owner.title', { name }))
  useLeaveWarning(changed)

  if (status === 'loading') return <MenuMessage />
  if (status === 'notFound') return <MenuNotFound slug={slug} />
  if (status === 'expired' || stopped === 'expired') return <MenuMessage title={t('menu.expiredTitle')} text={t('owner.expired')} />
  if (status === 'error' || stopped === 'error') return <MenuMessage title={t('menu.errorTitle')} text={t('menu.errorText')} />

  if (!loggedIn) {
    return (
      <LoginForm
        title={t('owner.title', { name })}
        onSubmit={api.login}
        expiredText={t('owner.expired')}
        onLogin={() => setLoggedIn(true)}
      />
    )
  }

  function logout() {
    if (changed && !window.confirm(t('owner.confirmLeave'))) return
    api.clearEmail()
    setChanged(false)
    setLoggedIn(false)
  }

  return (
    <div className="layout">
      <Sidebar
        links={[{ id: 'menu', label: t('owner.menu') }]}
        section="menu"
        onChange={() => {}}
        onLogoClick={scrollToTop}
        footer={
          <div className="owner-footer">
            <a href={`/${slug}`} target="_blank" rel="noreferrer" className="owner-view">{t('owner.view')}</a>
            <button className="logout" onClick={logout}>{t('admin.logout')}</button>
          </div>
        }
      />

      <main className="layout-main">
        <OwnerMenuForm api={api} business={business} onStop={setStopped} onChangedChange={setChanged} />
      </main>
    </div>
  )
}

export default Owner
