import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '../../i18n.jsx'
import { localName } from '../../config.js'
import LanguageSwitch from '../LanguageSwitch.jsx'
import Bill from './Bill.jsx'
import Contract from './Contract.jsx'
import './Print.css'

// Shows a preview of the bill or contract, and prints it in the chosen language.
// For printing, a copy is placed straight in <body> (outside the app),
// and the print styles hide everything else.
function PrintDocument({ business, type, onClose }) {
  const { t, lang } = useLanguage()
  const [docLang, setDocLang] = useState(lang) // starts in the site's language
  const Document = type === 'bill' ? Bill : Contract

  // close with the Escape key
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <>
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal card modal-wide" onClick={(e) => e.stopPropagation()}>
          <div className="form-title">
            <h2>{t(`print.${type}`)} · <bdi>{localName(business.name, lang)}</bdi></h2>
            <button className="icon" onClick={onClose} title={t('close')}>✕</button>
          </div>

          <div className="print-language">
            <span className="muted">{t('print.language')}</span>
            <LanguageSwitch value={docLang} onChange={setDocLang} />
          </div>

          <div className="doc-preview">
            <Document business={business} lang={docLang} />
          </div>

          <div className="form-actions modal-actions">
            <button onClick={() => window.print()}>{t('print.print')}</button>
            <button className="secondary" onClick={onClose}>{t('close')}</button>
          </div>
        </div>
      </div>

      {createPortal(
        <div className="print-only">
          <Document business={business} lang={docLang} />
        </div>,
        document.body,
      )}
    </>
  )
}

export default PrintDocument
