import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { logoFor } from '../../assets.js'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../../config.js'
import { useLanguage } from '../../i18n.jsx'
import { fullDesign, loadMenuFont } from '../../menuDesign.js'
import { menuColorStyle, menuColors } from '../../menuTheme.js'
import { useTheme } from '../../theme.jsx'
import InstagramIcon from '../InstagramIcon.jsx'
import ItemWindow from './ItemWindow.jsx'
import MenuBar from './MenuBar.jsx'
import MenuHeader from './MenuHeader.jsx'
import MenuSections from './MenuSections.jsx'
import MenuShare from './MenuShare.jsx'
import { scrollBackTo, useActiveSection, useIsWide } from './menuScroll.js'
import { menuSections, searchSections } from './menuSearch.js'
import './Menu.css'

// Menus with more items than this only draw the ones near the screen
const LONG_MENU = 60

// Quenu's own logo and Instagram, small, at the very bottom
function MadeByQuenu() {
  const { t } = useLanguage()
  const { theme } = useTheme()
  return (
    <div className="menu-quenu">
      <Link to="/home"><img src={logoFor('en', theme === 'dark')} alt="quenu" /></Link>
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t('footer.instagram')}>
        <InstagramIcon />
        <bdi>@{INSTAGRAM_HANDLE}</bdi>
      </a>
    </div>
  )
}

// A business's whole menu, in its own design.
// Used by the public page and by the live preview in the admin form.
function MenuView({ business }) {
  const { t, lang } = useLanguage()
  const { theme } = useTheme()
  const rootRef = useRef(null)
  const bodyRef = useRef(null)
  const barRef = useRef(null)
  const wide = useIsWide(rootRef)
  const [query, setQuery] = useState('')
  const [openItem, setOpenItem] = useState(null)
  const openedFrom = useRef(null) // the button of the open item
  const [jump, setJump] = useState(null) // a category to scroll to once the search is cleared

  const design = fullDesign(business.design)
  const { accent, background, font } = design
  const dark = theme === 'dark'
  const style = useMemo(
    () => ({ ...menuColorStyle(menuColors({ theme: business.theme, accent, background }, dark), dark), '--menu-font': `'${font}'` }),
    [business.theme, accent, background, dark, font],
  )

  const sections = useMemo(() => menuSections(business), [business])
  const found = useMemo(() => searchSections(sections, query), [sections, query])
  const long = sections.reduce((count, section) => count + section.items.length, 0) > LONG_MENU
  const { active, jumpTo } = useActiveSection({ rootRef, barRef, wide, watching: !query })

  useEffect(() => loadMenuFont(font), [font])

  // scroll once the whole menu is back on the page
  useEffect(() => {
    if (!jump) return
    jumpTo(jump.index)
  }, [jump, jumpTo])

  function handleJump(index) {
    setQuery('')
    setJump({ index })
  }

  // the results start at the top of the list
  function handleSearch(text) {
    setQuery(text)
    scrollBackTo(bodyRef.current)
  }

  const showItem = useCallback((item, button) => {
    openedFrom.current = button
    setOpenItem(item)
  }, [])
  const closeItem = useCallback(() => setOpenItem(null), [])

  // after closing, the keyboard goes back to the item
  useEffect(() => {
    if (!openItem) openedFrom.current?.focus({ preventScroll: true })
  }, [openItem])

  const share = <MenuShare business={business} />

  return (
    <div className={`menu corners-${design.corners} logo-${design.logoSize}`} style={style} lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="menu-page" ref={rootRef} inert={Boolean(openItem)}>
        <MenuHeader business={business} design={design} />

        <div className="menu-body" ref={bodyRef}>
          {sections.length > 0 && (
            <MenuBar
              barRef={barRef}
              wide={wide}
              sections={sections}
              active={active}
              onJump={handleJump}
              query={query}
              onSearch={handleSearch}
            >
              {share}
            </MenuBar>
          )}

          <main className={`menu-list layout-${design.layout}${long ? ' long' : ''}`}>
            <MenuSections
              sections={found}
              logo={business.logo}
              onOpen={showItem}
              emptyText={t(query ? 'menu.noResults' : 'menu.empty')}
            />
          </main>
        </div>

        <footer className="menu-footer">
          {/* on laptops it is in the side column */}
          {!(wide && sections.length > 0) && share}
          <MadeByQuenu />
        </footer>
      </div>

      {openItem && <ItemWindow item={openItem} onClose={closeItem} />}
    </div>
  )
}

export default memo(MenuView)
