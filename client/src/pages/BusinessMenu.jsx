import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SITE_URL, formatPrice, localName, logoFor, symbolFor } from '../config.js'
import { menuThemeStyle } from '../menuTheme.js'
import { useLanguage } from '../i18n.jsx'
import { useTheme } from '../theme.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import ThemeSwitch from '../components/ThemeSwitch.jsx'
import MenuNotFound from '../components/MenuNotFound.jsx'
import InstagramIcon from '../components/InstagramIcon.jsx'
import './BusinessMenu.css'

const messageKeys = {
  expired: ['menu.expiredTitle', 'menu.expiredText'],
  error: ['menu.errorTitle', 'menu.errorText'],
}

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
    QRCode.toDataURL(`${SITE_URL}/${slug}`, { margin: 1, width: 320 })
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
  const [business, setBusiness] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | notFound | expired | error

  useEffect(() => {
    fetch(`/api/businesses/${slug}`)
      .then(async (res) => {
        if (res.status === 404) return setStatus('notFound')
        if (res.status === 410) return setStatus('expired')
        if (!res.ok) return setStatus('error')

        const data = await res.json()
        setBusiness(data)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [slug])

  // the tab title follows the chosen language
  useEffect(() => {
    if (business) document.title = `${localName(business.name, lang)} · quenu`
  }, [business, lang])

  if (status === 'loading') {
    return <div className="menu-message"><p>{t('loading')}</p></div>
  }

  if (status === 'notFound') {
    return <MenuNotFound slug={slug} />
  }

  if (status !== 'ready') {
    const [title, text] = messageKeys[status]
    return (
      <div className="menu-message">
        <div className="menu-corner corner-switches"><LanguageSwitch /><ThemeSwitch /></div>
        <img src={symbolFor(theme === 'dark')} alt="" className="menu-message-icon" />
        <h1>{t(title)}</h1>
        <p>{t(text)}</p>
        <Link to="/home">{t('menu.home')}</Link>
      </div>
    )
  }

  const categories = business.categories || []
  const items = business.items || [] // a menu without categories has its items here

  return (
    <div className="menu" style={menuThemeStyle(business.theme)}>
      <header className="menu-header">
        <div className="menu-corner corner-switches"><LanguageSwitch /><ThemeSwitch /></div>
        <img src={business.logo} alt={localName(business.name, lang)} className="menu-logo" />
        <h1>{localName(business.name, lang)}</h1>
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
            aria-label={t('menu.instagram', { name: localName(business.name, lang) })}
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
