import { useState } from 'react'
import { useLanguage } from '../i18n.jsx'

const emptyForm = {
  businessName: '',
  ownerName: '',
  phone: '',
  email: '',
  type: 'restaurant',
  message: '',
}

function JoinForm() {
  const { t } = useLanguage()
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState('idle') // idle | sending | sent | error

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('sending')

    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      setForm(emptyForm)
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="card join-done">
        <span className="join-done-icon">✓</span>
        <h2>{t('join.doneTitle')}</h2>
        <p>{t('join.doneText')}</p>
        <button className="secondary" onClick={() => setStatus('idle')}>{t('join.again')}</button>
      </div>
    )
  }

  return (
    <div className="join">
      <h1>{t('join.title')}</h1>
      <p>{t('join.text')}</p>

      <form className="card join-form" onSubmit={handleSubmit}>
        <label>
          {t('join.businessName')}
          <input name="businessName" value={form.businessName} onChange={handleChange} required />
        </label>

        <label>
          {t('join.ownerName')}
          <input name="ownerName" value={form.ownerName} onChange={handleChange} required />
        </label>

        <div className="join-row">
          <label>
            {t('join.phone')}
            <input name="phone" type="tel" dir="ltr" value={form.phone} onChange={handleChange} required />
          </label>

          <label>
            {t('join.email')}
            <input name="email" type="email" dir="ltr" value={form.email} onChange={handleChange} required />
          </label>
        </div>

        <label>
          {t('join.type')}
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="restaurant">{t('type.restaurant')}</option>
            <option value="market">{t('type.market')}</option>
          </select>
        </label>

        <label>
          {t('join.message')}
          <textarea name="message" rows="4" value={form.message} onChange={handleChange} />
        </label>

        {status === 'error' && <p className="error">{t('join.error')}</p>}

        <button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? t('join.sending') : t('join.submit')}
        </button>
      </form>
    </div>
  )
}

export default JoinForm
