import { useState } from 'react'
import { adminFetch } from '../../adminApi.js'
import BusinessForm from './BusinessForm.jsx'
import QrCard from './QrCard.jsx'
import PrintDocument from './PrintDocument.jsx'

const typeLabels = { restaurant: 'مطعم', market: 'سوق' }
const DAY = 24 * 60 * 60 * 1000

function formatDate(date) {
  return new Date(date).toLocaleDateString('ar-u-nu-latn', { dateStyle: 'medium' })
}

function expiryStatus(expiresAt) {
  const daysLeft = (new Date(expiresAt) - new Date()) / DAY
  if (daysLeft <= 0) return { className: 'expired', label: 'منتهي' }
  if (daysLeft <= 30) return { className: 'soon', label: `باقي ${Math.ceil(daysLeft)} يوم` }
  return { className: 'active', label: 'فعّال' }
}

function BusinessesTab({ businesses, setBusinesses, loading, error }) {
  const [editing, setEditing] = useState(null) // null = list, 'new' = new form, or the business being edited
  const [actionError, setActionError] = useState('')
  const [qrBusiness, setQrBusiness] = useState(null) // the business whose QR card is open
  const [printing, setPrinting] = useState(null) // { business, type: 'bill' | 'contract' }

  function openForm(value) {
    setEditing(value)
    window.scrollTo({ top: 0 })
  }

  function handleSaved(saved, isNew) {
    setBusinesses(isNew ? [saved, ...businesses] : businesses.map((b) => (b._id === saved._id ? saved : b)))
    openForm(null)
  }

  async function deleteBusiness(business) {
    if (!window.confirm(`حذف "${business.name}"؟ رح تنحذف المنيو وكل صورها.`)) return
    try {
      await adminFetch(`/businesses/${business._id}`, { method: 'DELETE' })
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
        <h1>المنيوهات</h1>
        <button onClick={() => openForm('new')}>+ منيو جديد</button>
      </div>

      {loading && <p>جاري التحميل...</p>}
      {error && <p className="error">{error}</p>}
      {actionError && <p className="error">{actionError}</p>}
      {!loading && !error && businesses.length === 0 && <p>لا يوجد منيوهات بعد.</p>}

      <div className="business-rows">
        {businesses.map((business) => {
          const status = expiryStatus(business.expiresAt)
          return (
            <div className="card business-row" key={business._id}>
              <img src={business.logo} alt="" className="business-row-logo" />

              <div className="business-row-info">
                <h2>{business.name}</h2>
                <span className="muted">
                  {typeLabels[business.type]} · {business.owner.name} ·{' '}
                  <a href={`/${business.slug}`} target="_blank" rel="noreferrer"><bdi>/{business.slug}</bdi></a>
                </span>
              </div>

              <div className="business-row-expiry">
                <span className={`status ${status.className}`}>{status.label}</span>
                <span className="muted">لغاية {formatDate(business.expiresAt)}</span>
              </div>

              <div className="business-row-actions">
                <button className="secondary" onClick={() => setQrBusiness(business)}>QR</button>
                <button className="secondary" onClick={() => setPrinting({ business, type: 'bill' })}>فاتورة</button>
                <button className="secondary" onClick={() => setPrinting({ business, type: 'contract' })}>عقد</button>
                <button className="secondary" onClick={() => openForm(business)}>تعديل</button>
                <button className="danger" onClick={() => deleteBusiness(business)}>حذف</button>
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
