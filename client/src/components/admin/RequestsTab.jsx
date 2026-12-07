import { useState } from 'react'
import { adminFetch } from '../../adminApi.js'

const filters = [
  { id: 'new', label: 'جديد' },
  { id: 'done', label: 'تم' },
  { id: 'all', label: 'الكل' },
]

const typeLabels = { restaurant: 'مطعم', market: 'سوق' }

function formatDate(date) {
  return new Date(date).toLocaleString('ar-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })
}

function RequestsTab({ requests, setRequests, loading, error }) {
  const [filter, setFilter] = useState('new')
  const [actionError, setActionError] = useState('')

  const shown = filter === 'all' ? requests : requests.filter((r) => r.status === filter)

  async function toggleStatus(request) {
    const status = request.status === 'new' ? 'done' : 'new'
    try {
      const updated = await adminFetch(`/requests/${request._id}`, { method: 'PATCH', body: { status } })
      setRequests(requests.map((r) => (r._id === updated._id ? updated : r)))
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  async function deleteRequest(request) {
    if (!window.confirm(`حذف طلب "${request.businessName}"؟`)) return
    try {
      await adminFetch(`/requests/${request._id}`, { method: 'DELETE' })
      setRequests(requests.filter((r) => r._id !== request._id))
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <div>
      <h1>طلبات الانضمام</h1>

      <div className="filters">
        {filters.map((f) => {
          const count = f.id === 'all' ? requests.length : requests.filter((r) => r.status === f.id).length
          return (
            <button
              key={f.id}
              className={filter === f.id ? 'filter active' : 'filter'}
              onClick={() => setFilter(f.id)}
            >
              {f.label} ({count})
            </button>
          )
        })}
      </div>

      {loading && <p>جاري التحميل...</p>}
      {error && <p className="error">{error}</p>}
      {actionError && <p className="error">{actionError}</p>}
      {!loading && !error && shown.length === 0 && <p>لا يوجد طلبات هنا.</p>}

      <div className="requests">
        {shown.map((request) => (
          <div className={`card request ${request.status}`} key={request._id}>
            <div className="request-top">
              <div>
                <h2>{request.businessName}</h2>
                <span className="label">{typeLabels[request.type]}</span>
              </div>
              <span className="request-date">{formatDate(request.createdAt)}</span>
            </div>

            <dl className="request-details">
              <dt>صاحب المشروع</dt>
              <dd>{request.ownerName}</dd>
              <dt>الهاتف</dt>
              <dd><a href={`tel:${request.phone}`} dir="ltr">{request.phone}</a></dd>
              <dt>البريد</dt>
              <dd><a href={`mailto:${request.email}`}>{request.email}</a></dd>
            </dl>

            {request.message && <p className="request-message">{request.message}</p>}

            <div className="request-actions">
              <button onClick={() => toggleStatus(request)}>
                {request.status === 'new' ? 'تم التواصل ✓' : 'إرجاع لجديد'}
              </button>
              <button className="danger" onClick={() => deleteRequest(request)}>حذف</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RequestsTab
