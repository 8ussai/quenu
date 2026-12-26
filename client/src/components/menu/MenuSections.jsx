import { memo } from 'react'
import { formatPrice, localName } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'

// One item. The layout (list, grid, large or classic) is only CSS.
const MenuItem = memo(function MenuItem({ item, lang, logo, onOpen }) {
  return (
    <button type="button" className={item.image ? 'menu-item' : 'menu-item no-photo'} onClick={(e) => onOpen(item, e.currentTarget)}>
      {item.image ? (
        <img src={item.image} alt="" className="menu-item-photo" loading="lazy" decoding="async" />
      ) : (
        // only the grid shows this, so its cards stay in line
        <span className="menu-item-empty"><img src={logo} alt="" loading="lazy" /></span>
      )}
      <span className="menu-item-text">
        <b>{localName(item.name, lang)}</b>
        {item.description && <small dir="auto">{item.description}</small>}
        <span className="menu-price">{formatPrice(item.price, lang)}</span>
      </span>
    </button>
  )
})

// Every category with its items (or one list without a heading)
function MenuSections({ sections, logo, onOpen, emptyText }) {
  const { lang } = useLanguage()

  if (sections.length === 0) {
    return <p className="menu-empty">{emptyText}</p>
  }

  return sections.map((section) => (
    <section className="menu-section" key={section.id}>
      {section.name && <h2>{localName(section.name, lang)}</h2>}
      <div className="menu-items">
        {section.items.map((item) => (
          <MenuItem key={item._id || item._key} item={item} lang={lang} logo={logo} onOpen={onOpen} />
        ))}
      </div>
    </section>
  ))
}

export default memo(MenuSections)
