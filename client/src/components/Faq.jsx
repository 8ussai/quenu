import { useLanguage } from '../i18n.jsx'

function Faq() {
  const { t } = useLanguage()

  return (
    <section className="home-section">
      <h2>{t('faq.title')}</h2>
      <div className="faq card">
        {[1, 2, 3, 4].map((n) => (
          <details key={n}>
            <summary>{t(`faq${n}.q`)}</summary>
            <p>{t(`faq${n}.a`)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default Faq
