import { useState } from 'react'
import { savePassword } from '../../adminApi.js'

function LoginForm({ onLogin }) {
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
        setError('كلمة المرور غير صحيحة')
      }
    } catch {
      setError('ما قدرنا نتصل بالسيرفر')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <form className="card login-form" onSubmit={handleSubmit}>
        <img src="/logo/logo-ar.svg" alt="كوينو" className="login-logo" />
        <h1>لوحة التحكم</h1>

        <label>
          كلمة المرور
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
          {loading ? 'جاري الدخول...' : 'دخول'}
        </button>
      </form>
    </div>
  )
}

export default LoginForm
