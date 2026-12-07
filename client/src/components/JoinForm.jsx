import { useState } from 'react'

const emptyForm = {
  businessName: '',
  ownerName: '',
  phone: '',
  email: '',
  type: 'restaurant',
  message: '',
}

function JoinForm() {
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
        <h2>وصل طلبك ✓</h2>
        <p>شكراً لك، رح نتواصل معك قريباً.</p>
        <button onClick={() => setStatus('idle')}>إرسال طلب آخر</button>
      </div>
    )
  }

  return (
    <div>
      <h1>كن جزءاً منا</h1>
      <p>عبّي معلوماتك وبنتواصل معك لنجهّز منيو مشروعك.</p>

      <form className="card join-form" onSubmit={handleSubmit}>
        <label>
          اسم المشروع
          <input name="businessName" value={form.businessName} onChange={handleChange} required />
        </label>

        <label>
          اسم صاحب المشروع
          <input name="ownerName" value={form.ownerName} onChange={handleChange} required />
        </label>

        <label>
          رقم الهاتف
          <input name="phone" type="tel" dir="ltr" value={form.phone} onChange={handleChange} required />
        </label>

        <label>
          البريد الإلكتروني
          <input name="email" type="email" dir="ltr" value={form.email} onChange={handleChange} required />
        </label>

        <label>
          نوع المشروع
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="restaurant">مطعم</option>
            <option value="market">سوق</option>
          </select>
        </label>

        <label>
          رسالة (اختياري)
          <textarea name="message" rows="4" value={form.message} onChange={handleChange} />
        </label>

        {status === 'error' && <p className="error">صار خطأ، حاول مرة ثانية.</p>}

        <button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'جاري الإرسال...' : 'إرسال الطلب'}
        </button>
      </form>
    </div>
  )
}

export default JoinForm
