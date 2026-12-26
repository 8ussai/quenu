import { createContext, useContext, useEffect, useState } from 'react'

const KEY = 'theme'
const deviceDark = window.matchMedia('(prefers-color-scheme: dark)')

// The colours in index.css change when <html data-theme="dark">
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
}

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  // first visit: follow the device; after the switch is used: keep that choice
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem(KEY)
    const first = saved === 'dark' || saved === 'light' ? saved : deviceDark.matches ? 'dark' : 'light'
    applyTheme(first)
    return first
  })

  // until the switch is used, change along with the device
  useEffect(() => {
    function onDeviceChange(e) {
      if (localStorage.getItem(KEY)) return
      const next = e.matches ? 'dark' : 'light'
      applyTheme(next)
      setThemeState(next)
    }
    deviceDark.addEventListener('change', onDeviceChange)
    return () => deviceDark.removeEventListener('change', onDeviceChange)
  }, [])

  function setTheme(next) {
    localStorage.setItem(KEY, next)
    applyTheme(next)
    setThemeState(next)
  }

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

// Another mode for one part of the page (the menu preview), without changing the site's
export function ThemeOverride({ theme, onChange, children }) {
  return <ThemeContext.Provider value={{ theme, setTheme: onChange }}>{children}</ThemeContext.Provider>
}

// In a component: const { theme, setTheme } = useTheme()
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  return useContext(ThemeContext)
}
