import { localName } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'
import { shownHeader } from '../../menuDesign.js'
import { useTheme } from '../../theme.jsx'
import { MoonIcon, SunIcon } from './MenuIcons.jsx'

// Round buttons in the corner: the other language, and light/dark
function MenuSwitches() {
  const { t, lang, setLang } = useLanguage()
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'
  const other = lang === 'ar' ? 'en' : 'ar'

  return (
    <div className="menu-switches">
      <button type="button" lang={other} onClick={() => setLang(other)} aria-label={other === 'ar' ? 'العربية' : 'English'}>
        {other === 'ar' ? 'ع' : 'EN'}
      </button>
      <button type="button" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={t(isDark ? 'theme.light' : 'theme.dark')}>
        {isDark ? <SunIcon /> : <MoonIcon />}
      </button>
    </div>
  )
}

// The top of the menu: solid colour, cover photo or simple
function MenuHeader({ business, design }) {
  const { t, lang } = useLanguage()
  const header = shownHeader(design)

  return (
    <header className={`menu-header ${header}`}>
      <MenuSwitches />
      {header === 'cover' && <img src={design.cover} alt="" className="menu-cover" />}
      <div className="menu-title">
        <img src={business.logo} alt="" className={`menu-logo ${design.logoShape}`} />
        <div>
          <h1>{localName(business.name, lang)}</h1>
          <p>{t(`type.${business.type}`)}</p>
        </div>
      </div>
    </header>
  )
}

export default MenuHeader
