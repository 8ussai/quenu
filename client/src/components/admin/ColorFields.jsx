import { useLanguage } from '../../i18n.jsx'

// Quick picks for the main colour; any other colour can be chosen too
const PRESET_COLORS = ['#0F5C45', '#B3402A', '#6B2340', '#F2B705', '#1F4E8C', '#121614']

// The "any colour" button: a rainbow circle over the browser's colour input
function AnyColor({ value, onChange, label }) {
  const { t } = useLanguage()
  return (
    <>
      <label className="color-custom" title={t('form.colorCustom')}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={`${label}: ${t('form.colorCustom')}`} />
      </label>
      <bdi className="muted color-code">{value.toUpperCase()}</bdi>
    </>
  )
}

export function MainColorField({ value, onChange }) {
  const { t } = useLanguage()
  const label = t('design.mainColor')
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="color-picker">
        {PRESET_COLORS.map((color) => (
          <button
            type="button"
            key={color}
            className={value.toLowerCase() === color.toLowerCase() ? 'color-dot active' : 'color-dot'}
            style={{ background: color }}
            onClick={() => onChange(color)}
            title={color}
            aria-label={color}
          />
        ))}
        <AnyColor value={value} onChange={onChange} label={label} />
      </div>
    </div>
  )
}

// A colour that can be left empty: the menu then makes its own (shown as automatic)
export function OptionalColorField({ label, emptyLabel, value, automatic, onChange }) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="color-picker option-buttons">
        <button type="button" aria-pressed={!value} onClick={() => onChange('')}>{emptyLabel}</button>
        <AnyColor value={value || automatic} onChange={onChange} label={label} />
      </div>
    </div>
  )
}
