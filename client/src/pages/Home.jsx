import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import Intro from '../components/Intro.jsx'
import Features from '../components/Features.jsx'
import Pricing from '../components/Pricing.jsx'
import Faq from '../components/Faq.jsx'
import JoinForm from '../components/JoinForm.jsx'
import InstagramIcon from '../components/InstagramIcon.jsx'
import PartnersStrip from '../components/PartnersStrip.jsx'
import { useLanguage } from '../i18n.jsx'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SITE_DOMAIN } from '../config.js'
import { logoFor } from '../assets.js'
import { localName } from '../format.js'
import { fetchBusinesses } from '../publicApi.js'
import { useTheme } from '../theme.jsx'
import './Home.css'

const YEAR = new Date().getFullYear() // for the copyright line

// Smooth scroll to a part of the page, without changing the address
function scrollToId(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// The partners strip shows at most this many: the ones whose subscription ends soonest
const STRIP_MAX = 30

function soonestToExpire(businesses) {
  return [...businesses]
    .sort((a, b) => new Date(a.expiresAt) - new Date(b.expiresAt))
    .slice(0, STRIP_MAX)
}

// Businesses as sidebar sublist items
function toLinks(businesses, lang) {
  return businesses.map((business) => ({
    id: business._id,
    label: localName(business.name, lang),
    image: business.logo,
    to: `/${business.slug}`,
  }))
}

function Home() {
  const { t, lang } = useLanguage()
  const { theme } = useTheme()
  const [businesses, setBusinesses] = useState([])

  // the server sends them oldest first
  useEffect(() => {
    fetchBusinesses().then(setBusinesses)
  }, [])

  const ofType = (type) => businesses.filter((business) => business.type === type)
  const restaurants = ofType('restaurant')
  const cafes = ofType('cafe')
  const markets = ofType('market')

  const links = [
    { id: 'join', label: t('nav.join') },
    { id: 'restaurants', label: t('nav.restaurants'), children: toLinks(restaurants, lang) },
    { id: 'cafes', label: t('nav.cafes'), children: toLinks(cafes, lang) },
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
            cafesCount={cafes.length}
            marketsCount={markets.length}
            onJoin={() => scrollToId('join')}
            onPrices={() => scrollToId('pricing')}
          />

          <Features />

          <Pricing onChoose={() => scrollToId('join')} />

          {businesses.length > 0 && (
            <section className="home-section">
              <h2>{t('partners.title')}</h2>
              <PartnersStrip businesses={soonestToExpire(businesses)} lang={lang} />
            </section>
          )}

          <Faq />

          <footer className="home-footer" id="join">
            <JoinForm />

            <div className="footer-bottom">
              <img src={logoFor(lang, theme === 'dark')} alt="quenu" />
              <span>{t('footer.rights', { year: YEAR })}</span>
              <div className="footer-links">
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t('footer.instagram')}>
                  <InstagramIcon />
                  <bdi>@{INSTAGRAM_HANDLE}</bdi>
                </a>
                <bdi>{SITE_DOMAIN}</bdi>
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Home
