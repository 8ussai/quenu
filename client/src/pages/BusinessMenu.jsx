import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SITE_URL } from '../config.js'
import { logoFor } from '../assets.js'
import { formatPrice, localName } from '../format.js'
import { useBusiness, useDocumentTitle } from '../hooks.js'
import { menuThemeStyle } from '../menuTheme.js'
import { useLanguage } from '../i18n.jsx'
import { useTheme } from '../theme.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import ThemeSwitch from '../components/ThemeSwitch.jsx'
import MenuMessage from '../components/MenuMessage.jsx'
import MenuNotFound from '../components/MenuNotFound.jsx'
import InstagramIcon from '../components/InstagramIcon.jsx'
import './BusinessMenu.css'

const QR_SIZE = 320 // pixels

// Scrolls to a category without changing the address
function scrollToCategory(index) {
  document.getElementById(`category-${index}`).scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// The items of a category, or of a menu without categories
function MenuItems({ items, lang }) {
  return (
    <div className="menu-items">
      {items.map((item) => (
        <div className="menu-item" key={item._id}>
          {item.image && <img src={item.image} alt={localName(item.name, lang)} className="menu-item-image" />}

          <div className="menu-item-info">
            <h3>{localName(item.name, lang)}</h3>
            {item.description && <p>{item.description}</p>}
            <span className="menu-item-price">{formatPrice(item.price, lang)}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// A QR code for this menu, so a guest can share it with someone at the table.
// Always black on white so phone cameras can read it in dark mode too.
function MenuQr({ slug, text }) {
  const [image, setImage] = useState(null)

  useEffect(() => {
    QRCode.toDataURL(`${SITE_URL}/${slug}`, { margin: 1, width: QR_SIZE })
      .then(setImage)
      .catch(() => setImage(null))
  }, [slug])

  if (!image) return null

  return (
    <div className="menu-qr">
      <img src={image} alt="QR" />
      <p>{text}</p>
    </div>
  )
}

function BusinessMenu() {
  const { slug } = useParams()
  const { t, lang } = useLanguage()
  const { theme } = useTheme()
  const { business, status } = useBusiness(slug)
  const name = business ? localName(business.name, lang) : ''

  // the tab title follows the chosen language
  useDocumentTitle(name)

  if (status === 'loading') return <MenuMessage />
  if (status === 'notFound') return <MenuNotFound slug={slug} />
  if (status === 'expired') return <MenuMessage title={t('menu.expiredTitle')} text={t('menu.expiredText')} />
  if (status === 'error') return <MenuMessage title={t('menu.errorTitle')} text={t('menu.errorText')} />

  const categories = business.categories || []
  const items = business.items || [] // a menu without categories has its items here

  return (
    <div className="menu" style={menuThemeStyle(business.theme)}>
      <header className="menu-header">
        <div className="menu-corner corner-switches"><LanguageSwitch /><ThemeSwitch /></div>
        <img src={business.logo} alt={name} className="menu-logo" />
        <h1>{name}</h1>
      </header>

      {categories.length > 1 && (
        <nav className="menu-tabs">
          {categories.map((category, index) => (
            <button key={category._id} onClick={() => scrollToCategory(index)}>
              {localName(category.name, lang)}
            </button>
          ))}
        </nav>
      )}

      <main className="menu-body">
        {categories.length === 0 && items.length === 0 && <p className="menu-empty">{t('menu.empty')}</p>}

        {items.length > 0 && (
          <section className="menu-category">
            <MenuItems items={items} lang={lang} />
          </section>
        )}

        {categories.map((category, index) => (
          <section className="menu-category" id={`category-${index}`} key={category._id}>
            <h2>{localName(category.name, lang)}</h2>
            <MenuItems items={category.items} lang={lang} />
          </section>
        ))}
      </main>

      <MenuQr slug={business.slug} text={t('menu.qrText')} />

      <footer className="menu-footer">
        {/* the business's own Instagram, only when it has one */}
        {business.instagram && (
          <a
            className="menu-instagram"
            href={`https://www.instagram.com/${business.instagram}/`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('menu.instagram', { name })}
          >
            <InstagramIcon />
            <bdi>@{business.instagram}</bdi>
          </a>
        )}

        <div className="menu-quenu">
          <Link to="/home">
            {/* the white logo in dark mode */}
            <img src={logoFor('en', theme === 'dark')} alt="quenu" />
          </Link>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t('footer.instagram')}>
            <InstagramIcon />
            <bdi>@{INSTAGRAM_HANDLE}</bdi>
          </a>
        </div>
      </footer>
    </div>
  )
}

export default BusinessMenu
