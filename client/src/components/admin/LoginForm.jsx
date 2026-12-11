import { useState } from 'react'
import { useLanguage } from '../../i18n.jsx'
import { logoFor } from '../../config.js'
import LanguageSwitch from '../LanguageSwitch.jsx'
import ThemeSwitch from '../ThemeSwitch.jsx'
import { useTheme } from '../../theme.jsx'

// One email field. onSubmit(email) checks it with the server and returns true or false.
function LoginForm({ title, onSubmit, onLogin }) {
  const { t, lang } = useLanguage()
  const { theme } = useTheme()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (await onSubmit(email.trim())) {
        onLogin()
      } else {
        setError(t('login.wrong'))
      }
    } catch {
      setError(t('login.noServer'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <div className="login-corner corner-switches"><LanguageSwitch /><ThemeSwitch /></div>

      <form className="card login-form" onSubmit={handleSubmit}>
        <img src={logoFor(lang, theme === 'dark')} alt="quenu" className="login-logo" />
        <h1>{title}</h1>

        <label>
          {t('login.email')}
          <input
            type="email"
            dir="ltr"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoFocus
            required
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? t('login.loading') : t('login.submit')}
        </button>
      </form>
    </div>
  )
}

export default LoginForm
