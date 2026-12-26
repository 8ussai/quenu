import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { SITE_URL } from '../../config.js'
import { localName } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'
import InstagramIcon from '../InstagramIcon.jsx'

const QR_SIZE = 320 // pixels

// A QR code for this menu, so a guest can share it with someone at the table,
// and the business's own Instagram when it has one.
// The code is always black on white, so phone cameras can read it in dark mode too.
function MenuShare({ business }) {
  const { t, lang } = useLanguage()
  const { slug, instagram } = business
  const [image, setImage] = useState(null)

  useEffect(() => {
    let current = true
    QRCode.toDataURL(`${SITE_URL}/${slug}`, { margin: 1, width: QR_SIZE })
      .then((data) => current && setImage(data))
      .catch(() => current && setImage(null))
    return () => {
      current = false
    }
  }, [slug])

  return (
    <div className="menu-share">
      {image && (
        <>
          <img src={image} alt="QR" className="menu-qr" />
          <p>{t('menu.qrText')}</p>
        </>
      )}
      {instagram && (
        <a
          className="menu-instagram"
          href={`https://www.instagram.com/${instagram}/`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('menu.instagram', { name: localName(business.name, lang) })}
        >
          <InstagramIcon />
          <bdi>@{instagram}</bdi>
        </a>
      )}
    </div>
  )
}

export default MenuShare
