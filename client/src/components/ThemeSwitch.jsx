import { useLanguage } from '../i18n.jsx'
import { useTheme } from '../theme.jsx'

// One round button: shows a moon in light mode and a sun in dark mode
function ThemeSwitch() {
  const { t } = useLanguage()
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = t(isDark ? 'theme.light' : 'theme.dark')

  return (
    <button
      type="button"
      className="theme-switch"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
    >
      {isDark ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path
            d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" fill="currentColor" />
        </svg>
      )}
    </button>
  )
}

export default ThemeSwitch
