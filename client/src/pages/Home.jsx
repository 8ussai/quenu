import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import Intro from '../components/Intro.jsx'
import JoinForm from '../components/JoinForm.jsx'
import BusinessList from '../components/BusinessList.jsx'
import { useLanguage } from '../i18n.jsx'
import './Home.css'

function Home() {
  const { t } = useLanguage()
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

  const links = [
    { id: 'join', label: t('nav.join') },
    { id: 'restaurants', label: t('nav.restaurants') },
    { id: 'markets', label: t('nav.markets') },
  ]

  return (
    <div className="layout">
      <Sidebar links={links} section={section} onChange={setSection} onLogoClick={() => setSection('intro')} />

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
          <BusinessList title={t('nav.restaurants')} businesses={restaurants} loading={loading} />
        )}
        {section === 'markets' && (
          <BusinessList title={t('nav.markets')} businesses={markets} loading={loading} />
        )}
      </main>
    </div>
  )
}

export default Home
