import { useLanguage } from '../i18n.jsx'
import { logoFor } from '../config.js'
import LanguageSwitch from './LanguageSwitch.jsx'
import './Sidebar.css'

// links: [{ id, label, badge }]  (badge is optional)
function Sidebar({ links, section, onChange, onLogoClick, footer }) {
  const { lang } = useLanguage()

  return (
    <aside className="sidebar frosted">
      <div className="sidebar-top">
        <button className="sidebar-logo" onClick={onLogoClick}>
          <img src={logoFor(lang)} alt="quenu" />
        </button>
        <LanguageSwitch />
      </div>

      <nav className="sidebar-links">
        {links.map((link) => (
          <button
            key={link.id}
            className={section === link.id ? 'sidebar-link active' : 'sidebar-link'}
            onClick={() => onChange(link.id)}
          >
            {link.label}
            {link.badge > 0 && <span className="sidebar-badge">{link.badge}</span>}
          </button>
        ))}
      </nav>

      {footer && <div className="sidebar-footer">{footer}</div>}
    </aside>
  )
}

export default Sidebar
