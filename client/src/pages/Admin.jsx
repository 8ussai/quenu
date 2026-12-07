import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import LoginForm from '../components/admin/LoginForm.jsx'
import RequestsTab from '../components/admin/RequestsTab.jsx'
import { adminFetch, clearPassword, getPassword } from '../adminApi.js'
import './Admin.css'

function Admin() {
  const [loggedIn, setLoggedIn] = useState(Boolean(getPassword()))
  const [section, setSection] = useState('requests')
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loggedIn) return
    setLoading(true)
    adminFetch('/requests')
      .then((data) => setRequests(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [loggedIn])

  function logout() {
    clearPassword()
    setLoggedIn(false)
  }

  if (!loggedIn) {
    return <LoginForm onLogin={() => setLoggedIn(true)} />
  }

  const newCount = requests.filter((r) => r.status === 'new').length
  const links = [{ id: 'requests', label: 'الطلبات', badge: newCount }]

  return (
    <div className="layout">
      <Sidebar
        links={links}
        section={section}
        onChange={setSection}
        onLogoClick={() => setSection('requests')}
        footer={<button className="logout" onClick={logout}>تسجيل الخروج</button>}
      />

      <main className="layout-main">
        {section === 'requests' && (
          <RequestsTab requests={requests} setRequests={setRequests} loading={loading} error={error} />
        )}
      </main>
    </div>
  )
}

export default Admin
