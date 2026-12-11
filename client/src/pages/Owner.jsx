import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import LoginForm from '../components/admin/LoginForm.jsx'
import MenuEditor from '../components/admin/MenuEditor.jsx'
import MenuNotFound from '../components/MenuNotFound.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import ThemeSwitch from '../components/ThemeSwitch.jsx'
import { menuNameError } from '../components/admin/menuParts.js'
import { clearOwnerEmail, getOwnerEmail, loginOwner, ownerFetch, uploadOwnerImage } from '../ownerApi.js'
import { countItems, packages } from '../prices.js'
import { localName, symbolFor } from '../config.js'
import { useLanguage } from '../i18n.jsx'
import { useTheme } from '../theme.jsx'
import './Admin.css'
import './BusinessMenu.css'
import './Owner.css'

// A full-page message, like the menu page's "expired" one
function OwnerMessage({ title, text }) {
  const { t } = useLanguage()
  const { theme } = useTheme()
  return (
    <div className="menu-message">
      <div className="menu-corner corner-switches"><LanguageSwitch /><ThemeSwitch /></div>
      <img src={symbolFor(theme === 'dark')} alt="" className="menu-message-icon" />
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/home">{t('menu.home')}</Link>
    </div>
  )
}

// /:slug/owner: the business owner logs in with their email and edits their own menu.
// Only the categories and items can be changed here; the rest stays with the admin.
function Owner() {
  const { slug } = useParams()
  const { t, lang } = useLanguage()
  const [business, setBusiness] = useState(null) // the public info: name and logo
  const [status, setStatus] = useState('loading') // loading | login | ready | notFound | expired | error
  const [menu, setMenu] = useState(null) // { categories, items }
  const [packageId, setPackageId] = useState('small')
  const [changed, setChanged] = useState(false) // true when there are unsaved changes
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  // First the public info, so the login page can show the business name
  useEffect(() => {
    fetch(`/api/businesses/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (res.status === 404) return setStatus('notFound')
        if (res.status === 410) return setStatus('expired')
        if (!res.ok) return setStatus('error')
        setBusiness(await res.json())
        setStatus(getOwnerEmail(slug) ? 'ready' : 'login')
      })
      .catch(() => setStatus('error'))
  }, [slug])

  // Once logged in, the menu itself
  useEffect(() => {
    if (status !== 'ready' || menu) return
    ownerFetch(slug, '/menu')
      .then((data) => {
        setMenu({ categories: data.categories || [], items: data.items || [] })
        setPackageId(data.package)
      })
      .catch((err) => setStatus(err.status === 403 ? 'expired' : 'error'))
  }, [status, menu, slug])

  // the tab title follows the chosen language
  useEffect(() => {
    if (business) document.title = `${t('owner.title', { name: localName(business.name, lang) })} · quenu`
  }, [business, lang, t])

  // ask before leaving the page with unsaved changes
  useEffect(() => {
    if (!changed) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [changed])

  if (status === 'loading') {
    return <div className="menu-message"><p>{t('loading')}</p></div>
  }
  if (status === 'notFound') {
    return <MenuNotFound slug={slug} />
  }
  if (status === 'expired') {
    return <OwnerMessage title={t('menu.expiredTitle')} text={t('owner.expired')} />
  }
  if (status === 'error') {
    return <OwnerMessage title={t('menu.errorTitle')} text={t('menu.errorText')} />
  }

  const name = localName(business.name, lang)

  if (status === 'login') {
    return (
      <LoginForm
        title={t('owner.title', { name })}
        onSubmit={async (email) => {
          const result = await loginOwner(slug, email)
          if (result === 403) return t('owner.expired')
          return result === 200
        }}
        onLogin={() => setStatus('ready')}
      />
    )
  }

  function logout() {
    if (changed && !window.confirm(t('owner.confirmLeave'))) return
    clearOwnerEmail(slug)
    setChanged(false)
    setMenu(null)
    setStatus('login')
  }

  function changeMenu(newMenu) {
    setMenu(newMenu)
    setChanged(true)
    setSaved(false)
  }

  // shows an error above the menu
  function showError(message) {
    setError(message)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const itemCount = menu ? countItems(menu) : 0
  const maxItems = packages.find((p) => p.id === packageId)?.maxItems ?? null
  const canAddItems = maxItems === null || itemCount < maxItems
  const tooManyItems = maxItems !== null && itemCount > maxItems

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSaved(false)

    const nameError = menuNameError(menu, t, lang)
    if (nameError) return showError(nameError)
    if (itemCount === 0) return showError(t('form.errorNoItems'))
    if (tooManyItems) return showError(t('owner.errorTooMany', { count: itemCount, max: maxItems }))

    // _key is only used by React
    const body = JSON.parse(JSON.stringify(menu, (key, value) => (key === '_key' ? undefined : value)))

    setSaving(true)
    try {
      const data = await ownerFetch(slug, '/menu', { method: 'PUT', body })
      setMenu({ categories: data.categories || [], items: data.items || [] })
      setChanged(false)
      setSaved(true)
    } catch (err) {
      if (err.status === 403) setStatus('expired')
      else if (err.message === 'Too many items for this package') {
        showError(t('owner.errorTooMany', { count: itemCount, max: maxItems }))
      } else showError(t('form.errorSave', { message: err.message }))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="layout">
      <Sidebar
        links={[{ id: 'menu', label: t('owner.menu') }]}
        section="menu"
        onChange={() => {}}
        onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        footer={
          <div className="owner-footer">
            <a href={`/${slug}`} target="_blank" rel="noreferrer" className="owner-view">{t('owner.view')}</a>
            <button className="logout" onClick={logout}>{t('admin.logout')}</button>
          </div>
        }
      />

      <main className="layout-main">
        {!menu ? (
          <p className="muted">{t('loading')}</p>
        ) : (
          <form className="business-form" onSubmit={handleSubmit}>
            <div className="form-title owner-title">
              <img src={business.logo} alt="" className="owner-logo" />
              <div>
                <h1>{name}</h1>
                <p className="muted">{t('owner.hint')}</p>
              </div>
            </div>

            {error && <p className="error form-error">{error}</p>}

            <section className="card form-section">
              <h2>
                {t('form.menu')}{' '}
                <span className={tooManyItems ? 'danger-text' : 'muted'}>
                  {maxItems === null
                    ? t('form.itemCount', { count: itemCount })
                    : t('form.itemCountOf', { count: itemCount, max: maxItems })}
                </span>
              </h2>
              <MenuEditor
                menu={menu}
                onChange={changeMenu}
                upload={(file) => uploadOwnerImage(slug, file)}
                canAddItems={canAddItems}
              />
              {!canAddItems && (
                <p className={tooManyItems ? 'error limit-note' : 'muted limit-note'}>
                  {tooManyItems
                    ? t('owner.errorTooMany', { count: itemCount, max: maxItems })
                    : t('owner.limitReached', { max: maxItems })}
                </p>
              )}
            </section>

            <div className="form-actions frosted">
              <button type="submit" disabled={saving || !changed}>{saving ? t('form.saving') : t('form.save')}</button>
              {changed && <span className="muted">{t('owner.unsaved')}</span>}
              {saved && <span className="owner-saved">{t('owner.saved')}</span>}
            </div>
          </form>
        )}
      </main>
    </div>
  )
}

export default Owner
