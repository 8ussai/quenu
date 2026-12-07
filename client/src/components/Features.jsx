import { useLanguage } from '../i18n.jsx'

// Simple line icons (24 × 24)
const icons = [
  // no printing
  <g key="print"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z" /><path d="M3 3l18 18" /></g>,
  // instant updates
  <path key="bolt" d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  // two languages
  <g key="globe"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></g>,
  // colours
  <g key="palette"><path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.9-.8-1.4-.8-2.2 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.4-4-7.8-9-7.8z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></g>,
  // any phone
  <g key="phone"><rect x="7" y="2" width="10" height="20" rx="2.5" /><path d="M11 18h2" /></g>,
  // QR card
  <g key="qr"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM17 17h4v4h-4" /></g>,
]

function Features() {
  const { t } = useLanguage()

  return (
    <>
      <section className="home-section">
        <h2>{t('how.title')}</h2>
        <div className="steps">
          {[1, 2, 3].map((n) => (
            <div className="step card" key={n}>
              <span className="step-number">{n}</span>
              <h3>{t(`step${n}.title`)}</h3>
              <p>{t(`step${n}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2>{t('features.title')}</h2>
        <div className="features">
          {icons.map((icon, i) => (
            <div className="feature" key={i}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {icon}
              </svg>
              <div>
                <h3>{t(`feature${i + 1}.title`)}</h3>
                <p>{t(`feature${i + 1}.text`)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export default Features
