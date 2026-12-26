import { useEffect, useRef } from 'react'
import { formatPrice, localName } from '../../format.js'
import { useEscapeKey } from '../../hooks.js'
import { useLanguage } from '../../i18n.jsx'
import { CloseIcon } from './MenuIcons.jsx'

// One item up close: slides up from the bottom on phones, a centred window on laptops
function ItemWindow({ item, onClose }) {
  const { t, lang } = useLanguage()
  const closeRef = useRef(null)
  const name = localName(item.name, lang)
  useEscapeKey(onClose)

  // the keyboard starts on the close button
  useEffect(() => closeRef.current.focus({ preventScroll: true }), [])

  return (
    <div className="menu-window">
      <div className="menu-window-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className={item.image ? 'menu-window-box' : 'menu-window-box no-photo'} role="dialog" aria-modal="true" aria-label={name}>
          {item.image && <img src={item.image} alt={name} />}
          <button type="button" className="menu-window-close" ref={closeRef} onClick={onClose} aria-label={t('close')}>
            <CloseIcon />
          </button>
          <div className="menu-window-text">
            <h2>{name}</h2>
            {item.description && <p dir="auto">{item.description}</p>}
            <span className="menu-price">{formatPrice(item.price, lang)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ItemWindow
