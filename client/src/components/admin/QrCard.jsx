import { useEffect, useRef, useState } from 'react'
import { drawQrCard } from './drawQrCard.js'
import { SITE_URL, localName } from '../../config.js'
import { useLanguage } from '../../i18n.jsx'

function QrCard({ business, onClose }) {
  const { t, lang } = useLanguage()
  const scanText = t('qr.scan')
  const name = localName(business.name, lang)
  const canvasRef = useRef(null)
  const [status, setStatus] = useState('drawing') // drawing | ready | error
  const menuUrl = `${SITE_URL}/${business.slug}`

  useEffect(() => {
    drawQrCard(canvasRef.current, business, name, menuUrl, scanText)
      .then(() => setStatus('ready'))
      .catch(() => setStatus('error'))
  }, [business, name, menuUrl, scanText])

  // close with the Escape key
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  function download() {
    const link = document.createElement('a')
    link.download = `qr-${business.slug}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal card" onClick={(e) => e.stopPropagation()}>
        <div className="form-title">
          <h2>{t('qr.title')} · <bdi>{name}</bdi></h2>
          <button className="icon" onClick={onClose} title={t('close')}>✕</button>
        </div>

        <canvas ref={canvasRef} className="qr-preview" />

        {status === 'drawing' && <p className="muted">{t('qr.preparing')}</p>}
        {status === 'error' && <p className="error">{t('qr.error')}</p>}

        <p className="muted qr-url" dir="ltr">{menuUrl}</p>
        {menuUrl.includes('localhost') && (
          <p className="qr-warning">{t('qr.localhost')}</p>
        )}

        <div className="form-actions modal-actions">
          <button onClick={download} disabled={status !== 'ready'}>{t('qr.download')}</button>
          <button className="secondary" onClick={onClose}>{t('close')}</button>
        </div>
      </div>
    </div>
  )
}

export default QrCard
