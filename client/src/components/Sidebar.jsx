import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n.jsx'
import { logoFor } from '../config.js'
import LanguageSwitch from './LanguageSwitch.jsx'
import ThemeSwitch from './ThemeSwitch.jsx'
import { useTheme } from '../theme.jsx'
import './Sidebar.css'

// links: [{ id, label, badge, children }]
//   badge (optional): a number shown next to the label
//   children (optional): [{ id, label, image, to }]. The link then opens a sublist instead of calling onChange.
function Sidebar({ links, section, onChange, onLogoClick, footer }) {
  const { t, lang } = useLanguage()
  const { theme } = useTheme()
  const [openIds, setOpenIds] = useState([]) // links whose sublist is open
  const [mobileOpen, setMobileOpen] = useState(false) // the menu on phones

  function handleClick(link) {
    if (link.children) {
      setOpenIds(openIds.includes(link.id) ? openIds.filter((id) => id !== link.id) : [...openIds, link.id])
    } else {
      setMobileOpen(false)
      onChange(link.id)
    }
  }

  return (
    <aside className={mobileOpen ? 'sidebar frosted open' : 'sidebar frosted'}>
      <div className="sidebar-top">
        <button className="sidebar-logo" onClick={onLogoClick}>
          <img src={logoFor(lang, theme === 'dark')} alt="quenu" />
        </button>
        <div className="corner-switches">
          <LanguageSwitch />
          <ThemeSwitch />
        </div>
        <button
          className="sidebar-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={t('nav.menu')}
          aria-expanded={mobileOpen}
        >
          <span />
          <span />
        </button>
      </div>

      <nav className="sidebar-links">
        {links.map((link) => {
          const isOpen = openIds.includes(link.id)
          return (
            <div key={link.id}>
              <button
                className={section === link.id ? 'sidebar-link active' : 'sidebar-link'}
                onClick={() => handleClick(link)}
                aria-expanded={link.children ? isOpen : undefined}
              >
                {link.label}
                {link.badge > 0 && <span className="sidebar-badge">{link.badge}</span>}
                {link.children && <span className={isOpen ? 'sidebar-arrow open' : 'sidebar-arrow'}>›</span>}
              </button>

              {link.children && isOpen && (
                <div className="sidebar-sublist">
                  {link.children.length === 0 && <span className="sidebar-empty">{t('nav.empty')}</span>}
                  {link.children.map((child) => (
                    <Link key={child.id} to={child.to} className="sidebar-sublink">
                      <img src={child.image} alt="" />
                      <span>{child.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {footer && <div className="sidebar-footer">{footer}</div>}
    </aside>
  )
}

export default Sidebar
