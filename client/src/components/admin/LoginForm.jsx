import { useState } from 'react'
import { savePassword } from '../../adminApi.js'
import { useLanguage } from '../../i18n.jsx'
import { logoFor } from '../../config.js'
import LanguageSwitch from '../LanguageSwitch.jsx'
import ThemeSwitch from '../ThemeSwitch.jsx'
import { useTheme } from '../../theme.jsx'

function LoginForm({ onLogin }) {
  const { t, lang } = useLanguage()
  const { theme } = useTheme()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'x-admin-password': password },
      })
      if (res.ok) {
        savePassword(password)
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
        <h1>{t('admin.title')}</h1>

        <label>
          {t('login.password')}
          <input
            type="password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
