import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import Intro from '../components/Intro.jsx'
import Features from '../components/Features.jsx'
import Pricing from '../components/Pricing.jsx'
import Faq from '../components/Faq.jsx'
import JoinForm from '../components/JoinForm.jsx'
import { useLanguage } from '../i18n.jsx'
import { localName, logoFor } from '../config.js'
import './Home.css'

const YEAR = new Date().getFullYear() // for the copyright line

// Smooth scroll to a part of the page, without changing the address
function scrollToId(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Businesses as sidebar sublist items
function toLinks(businesses, lang) {
  return businesses.map((b) => ({ id: b._id, label: localName(b.name, lang), image: b.logo, to: `/${b.slug}` }))
}

function Home() {
  const { t, lang } = useLanguage()
  const [businesses, setBusinesses] = useState([])

  // the server sends them newest first
  useEffect(() => {
    fetch('/api/businesses')
      .then((res) => res.json())
      .then((data) => setBusinesses(data))
      .catch(() => setBusinesses([]))
  }, [])

  const restaurants = businesses.filter((b) => b.type === 'restaurant')
  const markets = businesses.filter((b) => b.type === 'market')

  const links = [
    { id: 'join', label: t('nav.join') },
    { id: 'restaurants', label: t('nav.restaurants'), children: toLinks(restaurants, lang) },
    { id: 'markets', label: t('nav.markets'), children: toLinks(markets, lang) },
  ]

  return (
    <div className="layout">
      <Sidebar
        links={links}
        onChange={(id) => scrollToId(id)}
        onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main className="layout-main">
        <div className="home">
          <Intro
            restaurantsCount={restaurants.length}
            marketsCount={markets.length}
            onJoin={() => scrollToId('join')}
            onPrices={() => scrollToId('pricing')}
          />

          <Features />

          <Pricing onChoose={() => scrollToId('join')} />

          {businesses.length > 0 && (
            <section className="home-section">
              <h2>{t('partners.title')}</h2>
              <div className="partners">
                {businesses.map((b) => (
                  <Link to={`/${b.slug}`} className="partner" key={b._id} title={localName(b.name, lang)}>
                    <img src={b.logo} alt={localName(b.name, lang)} />
                    <span>{localName(b.name, lang)}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <Faq />

          <footer className="home-footer" id="join">
            <JoinForm />

            <div className="footer-bottom">
              <img src={logoFor(lang)} alt="quenu" />
              <span>{t('footer.rights', { year: YEAR })}</span>
              <bdi>qu-enu.com</bdi>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Home
