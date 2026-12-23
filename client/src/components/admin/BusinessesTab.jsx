import { useState } from 'react'
import { adminApi } from '../../adminApi.js'
import { useLanguage } from '../../i18n.jsx'
import { DAY_MS, SITE_URL } from '../../config.js'
import { formatDate, localName } from '../../format.js'
import { themeColor } from '../../menuTheme.js'
import { businessPackage } from '../../prices.js'
import BusinessForm from './BusinessForm.jsx'
import QrCard from './QrCard.jsx'
import PrintDocument from './PrintDocument.jsx'

const EXPIRES_SOON_DAYS = 30

function expiryStatus(expiresAt, t) {
  const daysLeft = (new Date(expiresAt) - new Date()) / DAY_MS
  if (daysLeft <= 0) return { className: 'expired', label: t('status.expired') }
  if (daysLeft <= EXPIRES_SOON_DAYS) return { className: 'soon', label: t('status.soon', { days: Math.ceil(daysLeft) }) }
  return { className: 'active', label: t('status.active') }
}

function BusinessesTab({ businesses, setBusinesses, loading, error }) {
  const { t, lang } = useLanguage()
  const [editing, setEditing] = useState(null) // null = list, 'new' = new form, or the business being edited
  const [actionError, setActionError] = useState('')
  const [qrBusiness, setQrBusiness] = useState(null) // the business whose QR card is open
  const [printing, setPrinting] = useState(null) // { business, type: 'bill' | 'contract' }
  const [copiedId, setCopiedId] = useState(null) // the business whose owner link was just copied

  function openForm(value) {
    setEditing(value)
    window.scrollTo({ top: 0 })
  }

  function handleSaved(saved, isNew) {
    setBusinesses(isNew ? [saved, ...businesses] : businesses.map((b) => (b._id === saved._id ? saved : b)))
    openForm(null)
  }

  // Copies the full owner page address, ready to send to the owner.
  // If the browser blocks the clipboard, the address is shown so it can be copied by hand.
  async function copyOwnerLink(business) {
    const link = `${SITE_URL}/${business.slug}/owner`
    try {
      await navigator.clipboard.writeText(link)
      setCopiedId(business._id)
      setTimeout(() => setCopiedId((id) => (id === business._id ? null : id)), 2000)
    } catch {
      window.prompt(t('businesses.copyOwnerLink'), link)
    }
  }

  async function deleteBusiness(business) {
    if (!window.confirm(t('businesses.confirmDelete', { name: localName(business.name, lang) }))) return
    try {
      await adminApi.request(`/businesses/${business._id}`, { method: 'DELETE' })
      setBusinesses(businesses.filter((b) => b._id !== business._id))
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  if (editing) {
    return (
      <BusinessForm
        business={editing === 'new' ? null : editing}
        onSaved={handleSaved}
        onCancel={() => openForm(null)}
      />
    )
  }

  return (
    <div>
      <div className="form-title">
        <h1>{t('businesses.title')}</h1>
        <button onClick={() => openForm('new')}>{t('businesses.new')}</button>
      </div>

      {loading && <p>{t('loading')}</p>}
      {error && <p className="error">{error}</p>}
      {actionError && <p className="error">{actionError}</p>}
      {!loading && !error && businesses.length === 0 && <p>{t('businesses.empty')}</p>}

      <div className="business-rows">
        {businesses.map((business) => {
          const status = expiryStatus(business.expiresAt, t)
          return (
            <div className="card business-row" key={business._id}>
              <img
                src={business.logo}
                alt=""
                className="business-row-logo"
                style={{ outlineColor: themeColor(business.theme) }}
              />

              <div className="business-row-info">
                <h2>{localName(business.name, lang)}</h2>
                <span className="muted">
                  {t(`type.${business.type}`)} · {business.owner.name} · {t(`package.${businessPackage(business).id}`)} ·{' '}
                  <a href={`/${business.slug}`} target="_blank" rel="noreferrer"><bdi>/{business.slug}</bdi></a>
                </span>
              </div>

              <div className="business-row-expiry">
                <span className={`status ${status.className}`}>{status.label}</span>
                <span className="muted">{t('businesses.until', { date: formatDate(business.expiresAt, lang, 'medium') })}</span>
              </div>

              <div className="business-row-actions">
                <button className="secondary" onClick={() => setQrBusiness(business)}>QR</button>
                <button className="secondary" onClick={() => copyOwnerLink(business)}>
                  {copiedId === business._id ? t('businesses.copied') : t('businesses.copyOwnerLink')}
                </button>
                <button className="secondary" onClick={() => setPrinting({ business, type: 'bill' })}>{t('businesses.bill')}</button>
                <button className="secondary" onClick={() => setPrinting({ business, type: 'contract' })}>{t('businesses.contract')}</button>
                <button className="secondary" onClick={() => openForm(business)}>{t('businesses.edit')}</button>
                <button className="danger" onClick={() => deleteBusiness(business)}>{t('delete')}</button>
              </div>
            </div>
          )
        })}
      </div>

      {qrBusiness && <QrCard business={qrBusiness} onClose={() => setQrBusiness(null)} />}
      {printing && (
        <PrintDocument business={printing.business} type={printing.type} onClose={() => setPrinting(null)} />
      )}
    </div>
  )
}

export default BusinessesTab
