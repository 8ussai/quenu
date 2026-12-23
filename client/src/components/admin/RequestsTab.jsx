import { useState } from 'react'
import { adminApi } from '../../adminApi.js'
import { useLanguage } from '../../i18n.jsx'
import { formatDateTime } from '../../format.js'

const filters = ['new', 'done', 'all']

// requests: the ones loaded so far; total: how many the server has
function RequestsTab({ requests, setRequests, total, setTotal, onLoadMore, loading, error }) {
  const { t, lang } = useLanguage()
  const [filter, setFilter] = useState('new')
  const [actionError, setActionError] = useState('')
  const [loadingMore, setLoadingMore] = useState(false)
  const hasMore = requests.length < total

  async function loadMore() {
    setLoadingMore(true)
    try {
      await onLoadMore()
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  const shown = filter === 'all' ? requests : requests.filter((r) => r.status === filter)

  async function toggleStatus(request) {
    const status = request.status === 'new' ? 'done' : 'new'
    try {
      const updated = await adminApi.request(`/requests/${request._id}`, { method: 'PATCH', body: { status } })
      setRequests(requests.map((r) => (r._id === updated._id ? updated : r)))
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  async function deleteRequest(request) {
    if (!window.confirm(t('requests.confirmDelete', { name: request.businessName }))) return
    try {
      await adminApi.request(`/requests/${request._id}`, { method: 'DELETE' })
      setRequests(requests.filter((r) => r._id !== request._id))
      setTotal(total - 1)
      setActionError('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <div>
      <h1>{t('requests.title')}</h1>

      <div className="segmented filters">
        {filters.map((id) => {
          const count = id === 'all' ? total : requests.filter((r) => r.status === id).length
          return (
            <button key={id} className={filter === id ? 'active' : ''} onClick={() => setFilter(id)}>
              {t(`filter.${id}`)} ({count}{id !== 'all' && hasMore ? '+' : ''})
            </button>
          )
        })}
      </div>

      {loading && <p>{t('loading')}</p>}
      {error && <p className="error">{error}</p>}
      {actionError && <p className="error">{actionError}</p>}
      {!loading && !error && shown.length === 0 && <p>{t('requests.empty')}</p>}

      <div className="requests">
        {shown.map((request) => (
          <div className={`card request ${request.status}`} key={request._id}>
            <div className="request-top">
              <div>
                <h2>{request.businessName}</h2>
                <span className="label">{t(`type.${request.type}`)}</span>
              </div>
              <span className="request-date">{formatDateTime(request.createdAt, lang)}</span>
            </div>

            <dl className="request-details">
              <dt>{t('requests.owner')}</dt>
              <dd>{request.ownerName}</dd>
              <dt>{t('requests.phone')}</dt>
              <dd><a href={`tel:${request.phone}`} dir="ltr">{request.phone}</a></dd>
              <dt>{t('requests.email')}</dt>
              <dd><a href={`mailto:${request.email}`}>{request.email}</a></dd>
            </dl>

            {request.message && <p className="request-message">{request.message}</p>}

            <div className="request-actions">
              <button onClick={() => toggleStatus(request)}>
                {request.status === 'new' ? t('requests.markDone') : t('requests.markNew')}
              </button>
              <button className="danger" onClick={() => deleteRequest(request)}>{t('delete')}</button>
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <button className="secondary load-more" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? t('loading') : t('requests.more', { shown: requests.length, total })}
        </button>
      )}
    </div>
  )
}

export default RequestsTab
