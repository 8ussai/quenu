import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import Intro from '../components/Intro.jsx'
import JoinForm from '../components/JoinForm.jsx'
import BusinessList from '../components/BusinessList.jsx'
import './Home.css'

const links = [
  { id: 'join', label: 'كن جزءاً منا' },
  { id: 'restaurants', label: 'المطاعم' },
  { id: 'markets', label: 'الأسواق' },
]

function Home() {
  const [section, setSection] = useState('intro')
  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/businesses')
      .then((res) => res.json())
      .then((data) => setBusinesses(data))
      .catch(() => setBusinesses([]))
      .finally(() => setLoading(false))
  }, [])

  const restaurants = businesses.filter((b) => b.type === 'restaurant')
  const markets = businesses.filter((b) => b.type === 'market')

  return (
    <div className="layout">
      <Sidebar
        links={links}
        section={section}
        onChange={setSection}
        onLogoClick={() => setSection('intro')}
      />

      <main className="layout-main">
        {section === 'intro' && (
          <Intro
            restaurantsCount={restaurants.length}
            marketsCount={markets.length}
            onJoin={() => setSection('join')}
          />
        )}
        {section === 'join' && <JoinForm />}
        {section === 'restaurants' && (
          <BusinessList title="المطاعم" businesses={restaurants} loading={loading} />
        )}
        {section === 'markets' && (
          <BusinessList title="الأسواق" businesses={markets} loading={loading} />
        )}
      </main>
    </div>
  )
}

export default Home
