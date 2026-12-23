import { onlyPhone } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'

// The owner's name and contact details. The email is also their login for the owner page.
function OwnerSection({ owner, onChange }) {
  const { t } = useLanguage()

  function setField(field, value) {
    onChange({ ...owner, [field]: value })
  }

  return (
    <section className="card form-section">
      <h2>{t('form.owner')}</h2>
      <div className="form-grid">
        <label>
          {t('form.ownerName')}
          <input value={owner.name} onChange={(e) => setField('name', e.target.value)} required />
        </label>
        <label>
          {t('form.phone')}
          <input
            type="tel"
            inputMode="tel"
            dir="ltr"
            value={owner.phone}
            onChange={(e) => setField('phone', onlyPhone(e.target.value))}
            required
          />
        </label>
        <label>
          {t('form.email')}
          <input type="email" dir="ltr" value={owner.email} onChange={(e) => setField('email', e.target.value)} required />
        </label>
      </div>
    </section>
  )
}

export default OwnerSection
