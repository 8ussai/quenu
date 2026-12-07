import './Sidebar.css'

// links: [{ id, label, badge }]  (badge is optional)
function Sidebar({ links, section, onChange, onLogoClick, footer }) {
  return (
    <aside className="sidebar">
      <button className="sidebar-logo" onClick={onLogoClick}>
        <img src="/logo/logo-ar.svg" alt="كوينو" />
      </button>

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
