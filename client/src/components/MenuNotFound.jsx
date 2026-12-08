import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { localName } from '../config.js'
import { useLanguage } from '../i18n.jsx'
import LanguageSwitch from './LanguageSwitch.jsx'
import ThemeSwitch from './ThemeSwitch.jsx'

const SUGGESTIONS = 4 // how many real menus to suggest

// Shown for a menu address that doesn't exist, like /wrong-name:
// an empty plate that wobbles (tap it to spin it) and a few real menus to open instead.
function MenuNotFound({ slug }) {
  const { t, lang } = useLanguage()
  const [menus, setMenus] = useState([])
  const [spins, setSpins] = useState(0) // a new number restarts the spin animation

  useEffect(() => {
    fetch('/api/businesses')
      .then((res) => res.json())
      // a different few each time, so it feels like a suggestion
      .then((data) => setMenus([...data].sort(() => Math.random() - 0.5).slice(0, SUGGESTIONS)))
      .catch(() => setMenus([]))
  }, [])

  return (
    <div className="menu-message lost">
      <div className="menu-corner corner-switches"><LanguageSwitch /><ThemeSwitch /></div>

      <button
        type="button"
        className="lost-plate"
        onClick={() => setSpins(spins + 1)}
        title={t('menu.lostPlate')}
        aria-label={t('menu.lostPlate')}
      >
        <svg viewBox="0 0 220 150" key={spins} className={spins ? 'spin' : ''} aria-hidden="true">
          <ellipse cx="110" cy="132" rx="70" ry="8" className="lost-shadow" />

          {/* fork */}
          <g className="lost-fork">
            <rect x="24" y="62" width="6" height="62" rx="3" />
            <path d="M16 20 v30 a11 11 0 0 0 22 0 v-30" className="lost-line" />
            <path d="M23 20 v24 M31 20 v24" className="lost-line" />
          </g>

          {/* plate */}
          <g className="lost-dish">
            <circle cx="110" cy="76" r="56" className="lost-plate-rim" />
            <circle cx="110" cy="76" r="38" className="lost-plate-middle" />
            {/* a few crumbs: someone got here first */}
            <circle cx="98" cy="70" r="2.5" className="lost-crumb" />
            <circle cx="120" cy="84" r="2" className="lost-crumb" />
            <circle cx="114" cy="64" r="1.5" className="lost-crumb" />
          </g>

          {/* knife */}
          <g className="lost-knife">
            <rect x="190" y="72" width="6" height="52" rx="3" />
            <path d="M190 74 V26 c10 4 14 22 12 48 z" />
          </g>
        </svg>
      </button>

      <h1>{t('menu.lostTitle')}</h1>
      <p className="lost-text">{t('menu.lostText', { slug })}</p>

      {menus.length > 0 && (
        <>
          <h2 className="lost-try">{t('menu.lostTry')}</h2>
          <div className="lost-menus">
            {menus.map((menu) => (
              <Link to={`/${menu.slug}`} className="lost-menu" key={menu._id}>
                <img src={menu.logo} alt="" />
                <span>{localName(menu.name, lang)}</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <Link to="/home" className="lost-home">{t('menu.home')}</Link>
    </div>
  )
}

export default MenuNotFound
