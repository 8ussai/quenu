import { useLanguage } from '../i18n.jsx'
import { formatPrice } from '../config.js'
import { SETUP_PRICE, packages } from '../prices.js'

// The three packages, with the fixed prices from client/.env
function Pricing({ onChoose }) {
  const { t, lang } = useLanguage()

  return (
    <section className="home-section" id="pricing">
      <h2>{t('pricing.title')}</h2>
      <p className="section-text">{t('pricing.text', { price: formatPrice(SETUP_PRICE, lang) })}</p>

      <div className="pricing">
        {packages.map((pack, i) => (
          <div className={i === 1 ? 'card price-card featured' : 'card price-card'} key={pack.id}>
            <h3>{t(`package.${pack.id}`)}</h3>
            <span className="muted">{t(`package.${pack.id}Items`)}</span>
            <span className="price-amount">{t('package.annual', { price: formatPrice(pack.annual, lang) })}</span>
            <span className="muted">{t('package.installation', { price: formatPrice(pack.installation, lang) })}</span>
            <button className={i === 1 ? '' : 'secondary'} onClick={onChoose}>{t('pricing.cta')}</button>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Pricing
