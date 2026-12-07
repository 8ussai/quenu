import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import LoginForm from '../components/admin/LoginForm.jsx'
import RequestsTab from '../components/admin/RequestsTab.jsx'
import BusinessesTab from '../components/admin/BusinessesTab.jsx'
import { adminFetch, clearPassword, getPassword } from '../adminApi.js'
import { useLanguage } from '../i18n.jsx'
import './Admin.css'

function Admin() {
  const { t } = useLanguage()
  const [loggedIn, setLoggedIn] = useState(Boolean(getPassword()))
  const [section, setSection] = useState('requests')
  const [requests, setRequests] = useState([])
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loggedIn) return
    Promise.all([adminFetch('/requests'), adminFetch('/businesses')])
      .then(([requestsData, businessesData]) => {
        setRequests(requestsData)
        setBusinesses(businessesData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [loggedIn])

  function logout() {
    clearPassword()
    setLoggedIn(false)
  }

  if (!loggedIn) {
    return (
      <LoginForm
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
          <RequestsTab requests={requests} setRequests={setRequests} loading={loading} error={error} />
        )}
        {section === 'businesses' && (
          <BusinessesTab businesses={businesses} setBusinesses={setBusinesses} loading={loading} error={error} />
        )}
      </main>
    </div>
  )
}

export default Admin
