import { BUSINESS_TYPES } from '../../config.js'
import { useLanguage } from '../../i18n.jsx'
import NameFields from './NameFields.jsx'
import { cleanInstagram, cleanSlug } from './businessFormValues.js'

// The business itself: name, type, address and Instagram
function BusinessSection({ form, set }) {
  const { t } = useLanguage()

  return (
    <section className="card form-section">
      <h2>{t('form.business')}</h2>

      <div className="form-grid">
        <div>
          <span className="field-label">{t('form.name')}</span>
          <NameFields label={t('form.name')} value={form.name} onChange={(name) => set('name', name)} />
        </div>

        <label>
          {t('form.type')}
          <select value={form.type} onChange={(e) => set('type', e.target.value)}>
            {BUSINESS_TYPES.map((type) => <option key={type} value={type}>{t(`type.${type}`)}</option>)}
          </select>
        </label>

        <label className="full">
          {t('form.slug')}
          <div className="slug-input" dir="ltr">
            <span>{window.location.host}/</span>
            <input
              value={form.slug}
              onChange={(e) => set('slug', cleanSlug(e.target.value))}
              placeholder="al-sham-restaurant"
              required
            />
          </div>
        </label>

        <label className="full">
          {t('form.instagram')}
          <div className="slug-input" dir="ltr">
            <span>@</span>
            <input
              value={form.instagram}
              onChange={(e) => set('instagram', cleanInstagram(e.target.value))}
              placeholder="al.sham.restaurant"
            />
          </div>
        </label>
      </div>
    </section>
  )
}

export default BusinessSection
