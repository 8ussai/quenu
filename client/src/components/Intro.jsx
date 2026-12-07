import { useLanguage } from '../i18n.jsx'

function Intro({ restaurantsCount, marketsCount, onJoin }) {
  const { t } = useLanguage()
  const steps = [1, 2, 3]

  return (
    <div className="intro">
      <section className="hero">
        <div className="hero-text">
          <span className="label">{t('intro.label')}</span>
          <h1>{t('intro.title')}</h1>
          <p>{t('intro.text')}</p>
          <button onClick={onJoin}>{t('intro.cta')}</button>
        </div>
        <img src="/logo/symbol.svg" alt="" className="hero-symbol" />
      </section>

      <section className="stats">
        <div className="stat card">
          <span className="stat-number">{restaurantsCount}</span>
          <span className="stat-label">{t('intro.restaurants')}</span>
        </div>
        <div className="stat card">
          <span className="stat-number">{marketsCount}</span>
          <span className="stat-label">{t('intro.markets')}</span>
        </div>
      </section>

      <section className="steps">
        {steps.map((n) => (
          <div className="step card" key={n}>
            <span className="step-number">{n}</span>
            <h2>{t(`step${n}.title`)}</h2>
            <p>{t(`step${n}.text`)}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

export default Intro
