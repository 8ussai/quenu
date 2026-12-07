import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import Bill from './Bill.jsx'
import Contract from './Contract.jsx'
import './Print.css'

const titles = { bill: 'الفاتورة', contract: 'العقد' }

// Shows a preview of the bill or contract, and prints it.
// For printing, a copy is placed straight in <body> (outside the app),
// and the print styles hide everything else.
function PrintDocument({ business, type, onClose }) {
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
            <h2>{titles[type]} · <bdi>{business.name}</bdi></h2>
            <button className="icon" onClick={onClose} title="إغلاق">✕</button>
          </div>

          <div className="doc-preview">
            <Document business={business} />
          </div>

          <div className="form-actions modal-actions">
            <button onClick={() => window.print()}>طباعة</button>
            <button className="secondary" onClick={onClose}>إغلاق</button>
          </div>
        </div>
      </div>

      {createPortal(
        <div className="print-only">
          <Document business={business} />
        </div>,
        document.body,
      )}
    </>
  )
}

export default PrintDocument
