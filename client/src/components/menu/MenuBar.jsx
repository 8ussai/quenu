import { useEffect, useRef, useState } from 'react'
import { localName } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'
import { CloseIcon, SearchIcon } from './MenuIcons.jsx'
import { useTabInView } from './menuScroll.js'

function SearchBox({ query, onSearch, autoFocus = false }) {
  const { t } = useLanguage()
  const inputRef = useRef(null)

  useEffect(() => {
    if (autoFocus) inputRef.current.focus({ preventScroll: true })
  }, [autoFocus])

  return (
    <input
      ref={inputRef}
      type="search"
      className="menu-search"
      placeholder={t('menu.search')}
      aria-label={t('menu.search')}
      value={query}
      onChange={(e) => onSearch(e.target.value)}
      // in the admin's preview, Enter must not send the form around it
      onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
    />
  )
}

function Tabs({ sections, active, onJump }) {
  const { t, lang } = useLanguage()
  const tabsRef = useRef(null)
  useTabInView(tabsRef, active)

  return (
    <nav className="menu-tabs" ref={tabsRef} aria-label={t('menu.categories')}>
      {sections.map((section, index) => (
        <button type="button" key={section.id} aria-current={index === active} onClick={() => onJump(index)}>
          {localName(section.name, lang)}
        </button>
      ))}
    </nav>
  )
}

// Categories and search. On phones: a row that stays at the top, where the search opens
// over the tabs. On laptops: a side column with everything visible, and children under it.
function MenuBar({ barRef, wide, sections, active, onJump, query, onSearch, children }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false) // the search on phones
  const hasTabs = sections.length > 1
  const tabs = hasTabs && <Tabs sections={sections} active={query ? -1 : active} onJump={onJump} />

  if (wide) {
    return (
      <div className="menu-bar" ref={barRef}>
        <SearchBox query={query} onSearch={onSearch} />
        {tabs}
        {children}
      </div>
    )
  }

  // without tabs there is room for the search, so it is always open
  const searching = open || Boolean(query) || !hasTabs

  function closeSearch() {
    onSearch('')
    setOpen(false)
  }

  return (
    <div className="menu-bar" ref={barRef}>
      {searching ? (
        <>
          <SearchBox query={query} onSearch={onSearch} autoFocus={open} />
          {(hasTabs || query) && (
            <button type="button" className="menu-bar-button" onClick={closeSearch} aria-label={t('menu.closeSearch')}>
              <CloseIcon />
            </button>
          )}
        </>
      ) : (
        <>
          <button type="button" className="menu-bar-button" onClick={() => setOpen(true)} aria-label={t('menu.search')}>
            <SearchIcon />
          </button>
          {tabs}
        </>
      )}
    </div>
  )
}

export default MenuBar
