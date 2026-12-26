import { useLanguage } from '../i18n.jsx'
import { useTheme } from '../theme.jsx'
import { symbolFor } from '../assets.js'

function Intro({ restaurantsCount, cafesCount, marketsCount, onJoin, onPrices }) {
  const { t } = useLanguage()
  const { theme } = useTheme()

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="label">{t('intro.label')}</span>
          <h1>{t('intro.title')}</h1>
          <p>{t('intro.text')}</p>
          <div className="hero-actions">
            <button onClick={onJoin}>{t('intro.cta')}</button>
            <button className="hero-secondary" onClick={onPrices}>{t('intro.prices')}</button>
          </div>
        </div>
        <img src={symbolFor(theme === 'dark')} alt="" className="hero-symbol" />
      </section>

      <section className="stats">
        <div className="stat card">
          <span className="stat-number">{restaurantsCount}</span>
          <span className="stat-label">{t('intro.restaurants')}</span>
        </div>
        <div className="stat card">
          <span className="stat-number">{cafesCount}</span>
          <span className="stat-label">{t('intro.cafes')}</span>
        </div>
        <div className="stat card">
          <span className="stat-number">{marketsCount}</span>
          <span className="stat-label">{t('intro.markets')}</span>
        </div>
        <div className="stat card">
          <span className="stat-number" dir="ltr">24/7</span>
          <span className="stat-label">{t('intro.always')}</span>
        </div>
      </section>
    </>
  )
}

export default Intro
