import { useLanguage } from '../../i18n.jsx'

// Two boxes for one name: Arabic (right to left) and English (left to right).
// value: { ar, en }, onChange(newValue), label: what the name is, e.g. "Item name".
// Only one of the two is needed; the form checks that before saving.
function NameFields({ value: savedValue, onChange, label, className = '' }) {
  const { t } = useLanguage()
  // menus saved before names had two languages come without a name: start with empty boxes
  const value = savedValue || {}

  return (
    <div className={`name-fields ${className}`}>
      <input
        dir="rtl"
        lang="ar"
        placeholder={t('name.inArabic', { label })}
        aria-label={t('name.inArabic', { label })}
        value={value.ar || ''}
        onChange={(e) => onChange({ ...value, ar: e.target.value })}
      />
      <input
        dir="ltr"
        lang="en"
        placeholder={t('name.inEnglish', { label })}
        aria-label={t('name.inEnglish', { label })}
        value={value.en || ''}
        onChange={(e) => onChange({ ...value, en: e.target.value })}
      />
    </div>
  )
}

export default NameFields
