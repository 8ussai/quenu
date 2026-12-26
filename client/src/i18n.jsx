import { createContext, useContext, useState } from 'react'
import { translate } from './translations.js'

const KEY = 'lang'

// Sets the page language and direction (Arabic reads right to left)
function applyLanguage(lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  localStorage.setItem(KEY, lang)
}

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'
    applyLanguage(saved)
    return saved
  })

  function setLang(next) {
    applyLanguage(next)
    setLangState(next)
  }

  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>
}

// Another language for one part of the page (the menu preview), without changing the site's
export function LanguageOverride({ lang, onChange, children }) {
  return <LanguageContext.Provider value={{ lang, setLang: onChange }}>{children}</LanguageContext.Provider>
}

// In a component: const { t, lang, setLang } = useLanguage()
// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const { lang, setLang } = useContext(LanguageContext)
  const t = (key, values) => translate(lang, key, values)
  return { lang, setLang, t }
}
