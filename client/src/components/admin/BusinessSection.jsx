import { adminApi } from '../../adminApi.js'
import { BUSINESS_TYPES } from '../../config.js'
import { formatPrice, localName } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'
import { menuThemeStyle } from '../../menuTheme.js'
import ImageUpload from './ImageUpload.jsx'
import NameFields from './NameFields.jsx'
import { cleanInstagram, cleanSlug } from './businessFormValues.js'

// Quick picks from the brand palette; any other colour can be chosen too
const PRESET_COLORS = ['#0F5C45', '#F28C28', '#121614', '#5C6662', '#E3F0EB', '#F6F8F7']

// A price shown in the colour previews
const SAMPLE_PRICE = 3.5

// How the menu's top looks on phones in light and dark mode
function ThemePreviews({ color, name }) {
  const { t, lang } = useLanguage()
  return (
    <div className="theme-previews" style={menuThemeStyle(color)}>
      {['light', 'dark'].map((mode) => (
        <div className={`theme-preview ${mode}`} key={mode}>
          <div className="theme-preview-header">{name}</div>
          <div className="theme-preview-item"><span /><b>{formatPrice(SAMPLE_PRICE, lang)}</b></div>
          <small>{t(`theme.${mode}`)}</small>
        </div>
      ))}
    </div>
  )
}

function ColorField({ value, onChange, previewName }) {
  const { t } = useLanguage()
  return (
    <div className="color-field">
      <span className="field-label">{t('form.color')}</span>
      <div className="color-picker">
        {PRESET_COLORS.map((color) => (
          <button
            type="button"
            key={color}
            className={value.toLowerCase() === color.toLowerCase() ? 'color-dot active' : 'color-dot'}
            style={{ background: color }}
            onClick={() => onChange(color)}
            title={color}
          />
        ))}
        <label className="color-custom" title={t('form.colorCustom')}>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
        </label>
        <bdi className="muted color-code">{value.toUpperCase()}</bdi>
      </div>
      <ThemePreviews color={value} name={previewName} />
    </div>
  )
}

// The business itself: name, type, address, Instagram, logo and colour
function BusinessSection({ form, set }) {
  const { t, lang } = useLanguage()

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

      <div className="form-row">
        <div>
          <span className="field-label">{t('form.logo')}</span>
          <ImageUpload value={form.logo} onChange={(logo) => set('logo', logo)} upload={adminApi.uploadImage} canRemove={false} />
        </div>

        <ColorField
          value={form.theme}
          onChange={(theme) => set('theme', theme)}
          previewName={localName(form.name, lang) || t('form.name')}
        />
      </div>
    </section>
  )
}

export default BusinessSection
