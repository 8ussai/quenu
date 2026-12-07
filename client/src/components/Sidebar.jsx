const links = [
  { id: 'join', label: 'كن جزءاً منا' },
  { id: 'restaurants', label: 'المطاعم' },
  { id: 'markets', label: 'الأسواق' },
]

function Sidebar({ section, onChange }) {
  return (
    <aside className="sidebar">
      <button className="sidebar-logo" onClick={() => onChange('intro')}>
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
          </button>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
