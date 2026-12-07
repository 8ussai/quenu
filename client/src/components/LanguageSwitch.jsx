import { useLanguage } from '../i18n.jsx'

// Two-button switch: ع / EN
// Without props it changes the site's language; with value/onChange it can be used for anything else.
function LanguageSwitch({ value, onChange }) {
  const { lang, setLang } = useLanguage()
  const current = value ?? lang
  const change = onChange ?? setLang

  return (
    <div className="segmented language-switch" role="group" aria-label="Language">
      <button type="button" className={current === 'ar' ? 'active' : ''} onClick={() => change('ar')} lang="ar">ع</button>
      <button type="button" className={current === 'en' ? 'active' : ''} onClick={() => change('en')} lang="en">EN</button>
    </div>
  )
}

export default LanguageSwitch
