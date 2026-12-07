import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatPrice } from '../config.js'
import { menuThemeStyle } from '../menuTheme.js'
import { useLanguage } from '../i18n.jsx'
import LanguageSwitch from '../components/LanguageSwitch.jsx'
import './BusinessMenu.css'

const messageKeys = {
  notFound: ['menu.notFoundTitle', 'menu.notFoundText'],
  expired: ['menu.expiredTitle', 'menu.expiredText'],
  error: ['menu.errorTitle', 'menu.errorText'],
}

// Scrolls to a category without changing the address
function scrollToCategory(index) {
  document.getElementById(`category-${index}`).scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function BusinessMenu() {
  const { slug } = useParams()
  const { t, lang } = useLanguage()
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
        document.title = `${data.name} · quenu`
      })
      .catch(() => setStatus('error'))
  }, [slug])

  if (status === 'loading') {
    return <div className="menu-message"><p>{t('loading')}</p></div>
  }

  if (status !== 'ready') {
    const [title, text] = messageKeys[status]
    return (
      <div className="menu-message">
        <div className="menu-corner"><LanguageSwitch /></div>
        <img src="/logo/symbol.svg" alt="" className="menu-message-icon" />
        <h1>{t(title)}</h1>
        <p>{t(text)}</p>
        <Link to="/home">{t('menu.home')}</Link>
      </div>
    )
  }

  return (
    <div className="menu" style={menuThemeStyle(business.theme)}>
      <header className="menu-header">
        <div className="menu-corner"><LanguageSwitch /></div>
        <img src={business.logo} alt={business.name} className="menu-logo" />
        <h1>{business.name}</h1>
      </header>

      {business.categories.length > 1 && (
        <nav className="menu-tabs">
          {business.categories.map((category, index) => (
            <button key={category._id} onClick={() => scrollToCategory(index)}>
              {category.name}
            </button>
          ))}
        </nav>
      )}

      <main className="menu-body">
        {business.categories.length === 0 && <p className="menu-empty">{t('menu.empty')}</p>}

        {business.categories.map((category, index) => (
          <section className="menu-category" id={`category-${index}`} key={category._id}>
            <h2>{category.name}</h2>

            <div className="menu-items">
              {category.items.map((item) => (
                <div className="menu-item" key={item._id}>
                  {item.image && <img src={item.image} alt={item.name} className="menu-item-image" />}

                  <div className="menu-item-info">
                    <h3>{item.name}</h3>
                    {item.description && <p>{item.description}</p>}
                    <span className="menu-item-price">{formatPrice(item.price, lang)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="menu-footer">
        <Link to="/home">
          {/* the white logo when the phone is in dark mode */}
          <picture>
            <source srcSet="/logo/logo-en-light.svg" media="(prefers-color-scheme: dark)" />
            <img src="/logo/logo-en.svg" alt="quenu" />
          </picture>
        </Link>
      </footer>
    </div>
  )
}

export default BusinessMenu
