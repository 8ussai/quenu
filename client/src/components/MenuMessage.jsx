import { Link } from 'react-router-dom'
import { symbolFor } from '../assets.js'
import { useLanguage } from '../i18n.jsx'
import { useTheme } from '../theme.jsx'
import LanguageSwitch from './LanguageSwitch.jsx'
import ThemeSwitch from './ThemeSwitch.jsx'

// A full-page message in place of a menu, like "this menu has expired".
// Without a title it is the loading message.
function MenuMessage({ title, text }) {
  const { t } = useLanguage()
  const { theme } = useTheme()

  if (!title) {
    return <div className="menu-message"><p>{t('loading')}</p></div>
  }

  return (
    <div className="menu-message">
      <div className="menu-corner corner-switches"><LanguageSwitch /><ThemeSwitch /></div>
      <img src={symbolFor(theme === 'dark')} alt="" className="menu-message-icon" />
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/home">{t('menu.home')}</Link>
    </div>
  )
}

export default MenuMessage
