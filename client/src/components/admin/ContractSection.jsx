import { formatDate, yearsLabel } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'
import { endDate } from './businessFormValues.js'

const YEAR_OPTIONS = [1, 2, 3, 4, 5]

// The contract's start date and length; the end date (and the menu's expiry) follows from them
function ContractSection({ contract, onChange }) {
  const { t, lang } = useLanguage()

  function setField(field, value) {
    onChange({ ...contract, [field]: value })
  }

  return (
    <section className="card form-section">
      <h2>{t('form.contract')}</h2>
      <div className="form-grid three">
        <label>
          {t('form.startDate')}
          <input type="date" value={contract.startDate} onChange={(e) => setField('startDate', e.target.value)} required />
        </label>
        <label>
          {t('form.years')}
          <select value={contract.years} onChange={(e) => setField('years', Number(e.target.value))}>
            {YEAR_OPTIONS.map((years) => (
              <option key={years} value={years}>{yearsLabel(years, t)}</option>
            ))}
          </select>
        </label>
        <div className="contract-end">
          <span className="field-label">{t('form.endDate')}</span>
          <strong>{contract.startDate ? formatDate(endDate(contract.startDate, contract.years), lang) : '-'}</strong>
        </div>
      </div>
      <p className="muted">{t('form.expiryHint')}</p>
    </section>
  )
}

export default ContractSection
