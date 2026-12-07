import { useEffect, useRef, useState } from 'react'
import { drawQrCard } from './drawQrCard.js'

// The address printed in the QR code. Set VITE_SITE_URL in client/.env (for example https://qu-enu.com)
// so cards printed on your computer don't point to localhost.
const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin

function QrCard({ business, onClose }) {
  const canvasRef = useRef(null)
  const [status, setStatus] = useState('drawing') // drawing | ready | error
  const menuUrl = `${SITE_URL}/${business.slug}`

  useEffect(() => {
    drawQrCard(canvasRef.current, business, menuUrl)
      .then(() => setStatus('ready'))
      .catch(() => setStatus('error'))
  }, [business, menuUrl])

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
          <h2>رمز QR · <bdi>{business.name}</bdi></h2>
          <button className="icon" onClick={onClose} title="إغلاق">✕</button>
        </div>

        <canvas ref={canvasRef} className="qr-preview" />

        {status === 'drawing' && <p className="muted">جاري التجهيز...</p>}
        {status === 'error' && <p className="error">ما قدرنا نجهز الصورة. تأكد إنه الشعار موجود.</p>}

        <p className="muted qr-url" dir="ltr">{menuUrl}</p>
        {menuUrl.includes('localhost') && (
          <p className="qr-warning">
            الرمز بيفتح localhost، يعني بيشتغل بس على جهازك. قبل الطباعة حط رابط الموقع في VITE_SITE_URL.
          </p>
        )}

        <div className="form-actions modal-actions">
          <button onClick={download} disabled={status !== 'ready'}>تنزيل PNG</button>
          <button className="secondary" onClick={onClose}>إغلاق</button>
        </div>
      </div>
    </div>
  )
}

export default QrCard
