import { useState } from 'react'
import { translate } from '../../translations.js'
import { INSTAGRAM_HANDLE, formatDate, formatPrice, localName, logoFor } from '../../config.js'
import InstagramIcon from '../InstagramIcon.jsx'
import { billLines, businessPackage } from '../../prices.js'

// The bill number, like Q-2026-A3F09C: the year the contract starts and the end of the business id.
// It is the same every time the bill is printed. The last 6 characters of a MongoDB id
// are a counter, so two businesses don't get the same number.
function billNumber(business) {
  const year = new Date(business.contract.startDate).getUTCFullYear()
  return `Q-${year}-${business._id.slice(-6).toUpperCase()}`
}

// lang: the language the bill is printed in ('ar' or 'en')
function Bill({ business, lang }) {
  const [today] = useState(() => new Date())
  const t = (key, values) => translate(lang, key, values)
  const packageName = t(`package.${businessPackage(business).id}`)
  const labels = {
    setup: t('doc.lineSetup'),
    service: t('doc.lineService', { package: packageName }),
    annual: t('doc.lineAnnual', { package: packageName }),
  }
  const lines = billLines(business)
  const total = lines.reduce((sum, line) => sum + line.quantity * line.price, 0)

  return (
    <div className="doc" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <header className="doc-header">
        <img src={logoFor(lang)} alt="quenu" className="doc-logo" />
        <div className="doc-meta">
          <h1>{t('doc.bill')}</h1>
          <span>{t('doc.number')}: <bdi>{billNumber(business)}</bdi></span>
          <span>{t('doc.date')}: {formatDate(today, lang)}</span>
        </div>
      </header>

      <section className="doc-parties">
        <div>
          <h3>{t('doc.to')}</h3>
          <p><strong>{localName(business.name, lang)}</strong></p>
          <p>{business.owner.name}</p>
          <p><bdi>{business.owner.phone}</bdi></p>
          <p><bdi>{business.owner.email}</bdi></p>
        </div>
        <div>
          <h3>{t('doc.period')}</h3>
          <p>{t('doc.from', { date: formatDate(business.contract.startDate, lang) })}</p>
          <p>{t('doc.until', { date: formatDate(business.contract.endDate, lang) })}</p>
        </div>
      </section>

      <table className="doc-table">
        <thead>
          <tr>
            <th>{t('doc.description')}</th>
            <th>{t('doc.quantity')}</th>
            <th>{t('doc.price')}</th>
            <th>{t('doc.amount')}</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.key}>
              <td>{labels[line.key]}</td>
              <td>{line.quantity}</td>
              <td>{formatPrice(line.price, lang)}</td>
              <td>{formatPrice(line.quantity * line.price, lang)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan="3">{t('doc.total')}</td>
            <td>{formatPrice(total, lang)}</td>
          </tr>
        </tfoot>
      </table>

      <p className="doc-note">{t('doc.billNote')}</p>

      <footer className="doc-footer">
        <span>{t('doc.footer')}</span>
        <span className="doc-links">
          <span className="doc-instagram">
            <InstagramIcon />
            <bdi>@{INSTAGRAM_HANDLE}</bdi>
          </span>
          <bdi>qu-enu.com</bdi>
        </span>
      </footer>
    </div>
  )
}

export default Bill
