import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import LoginForm from '../components/admin/LoginForm.jsx'
import RequestsTab from '../components/admin/RequestsTab.jsx'
import BusinessesTab from '../components/admin/BusinessesTab.jsx'
import { adminApi } from '../adminApi.js'
import { useLanguage } from '../i18n.jsx'
import './Admin.css'

const REQUESTS_PAGE = 100 // the most the server sends at once

function Admin() {
  const { t } = useLanguage()
  const [loggedIn, setLoggedIn] = useState(() => Boolean(adminApi.getEmail()))
  const [section, setSection] = useState('requests')
  const [requests, setRequests] = useState([])
  const [requestsTotal, setRequestsTotal] = useState(0) // all requests on the server, not only the loaded ones
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loggedIn) return
    Promise.all([adminApi.request(`/requests?page=1&limit=${REQUESTS_PAGE}`), adminApi.request('/businesses')])
      .then(([requestsData, businessesData]) => {
        setRequests(requestsData.items)
        setRequestsTotal(requestsData.total)
        setBusinesses(businessesData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [loggedIn])

  // the server sends requests a page at a time, newest first
  async function loadMoreRequests() {
    const page = Math.floor(requests.length / REQUESTS_PAGE) + 1
    const data = await adminApi.request(`/requests?page=${page}&limit=${REQUESTS_PAGE}`)
    const known = new Set(requests.map((r) => r._id))
    setRequests([...requests, ...data.items.filter((r) => !known.has(r._id))])
    setRequestsTotal(data.total)
  }

  function logout() {
    adminApi.clearEmail()
    setLoggedIn(false)
  }

  if (!loggedIn) {
    return (
      <LoginForm
        title={t('admin.title')}
        onSubmit={adminApi.login}
        onLogin={() => {
          setLoading(true)
          setLoggedIn(true)
        }}
      />
    )
  }

  const newCount = requests.filter((r) => r.status === 'new').length
  const links = [
    { id: 'requests', label: t('admin.requests'), badge: newCount },
    { id: 'businesses', label: t('admin.businesses') },
  ]

  return (
    <div className="layout">
      <Sidebar
        links={links}
        section={section}
        onChange={setSection}
        onLogoClick={() => setSection('requests')}
        footer={<button className="logout" onClick={logout}>{t('admin.logout')}</button>}
      />

      <main className="layout-main">
        {section === 'requests' && (
          <RequestsTab
            requests={requests}
            setRequests={setRequests}
            total={requestsTotal}
            setTotal={setRequestsTotal}
            onLoadMore={loadMoreRequests}
            loading={loading}
            error={error}
          />
        )}
        {section === 'businesses' && (
          <BusinessesTab businesses={businesses} setBusinesses={setBusinesses} loading={loading} error={error} />
        )}
      </main>
    </div>
  )
}

export default Admin
