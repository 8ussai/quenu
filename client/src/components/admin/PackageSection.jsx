import { formatPrice } from '../../format.js'
import { useLanguage } from '../../i18n.jsx'
import { SETUP_PRICE, billLines, billTotal, packageById, packageForItems, packages } from '../../prices.js'

// One package to pick. A package smaller than the menu can't be chosen.
function PackageOption({ pack, chosen, itemCount, onChoose }) {
  const { t, lang } = useLanguage()
  const tooSmall = pack.maxItems !== null && itemCount > pack.maxItems
  const fits = pack.id === packageForItems(itemCount).id
  const classes = ['package', chosen && 'active', tooSmall && 'too-small'].filter(Boolean).join(' ')

  return (
    <label className={classes}>
      <input type="radio" name="package" checked={chosen} disabled={tooSmall} onChange={onChoose} />
      <strong>{t(`package.${pack.id}`)}</strong>
      <span className="muted">{t(`package.${pack.id}Items`)}</span>
      <span className="package-price">{t('package.annual', { price: formatPrice(pack.annual, lang) })}</span>
      <span className="muted">{t('package.service', { price: formatPrice(pack.service, lang) })}</span>
      {fits && <span className="package-fits">{t('package.fits', { count: itemCount })}</span>}
      {tooSmall && <span className="package-too-small">{t('package.tooSmall', { count: itemCount })}</span>}
    </label>
  )
}

// The package, the optional photos-and-prices fee, and the bill total.
// The prices are fixed in client/.env.
function PackageSection({ form, itemCount, onChange }) {
  const { t, lang } = useLanguage()
  const { billing } = form
  const chosenPackage = packageById(billing.package)

  function setField(field, value) {
    onChange({ ...billing, [field]: value })
  }

  return (
    <section className="card form-section">
      <h2>{t('form.package')}</h2>
      <div className="packages">
        {packages.map((pack) => (
          <PackageOption
            key={pack.id}
            pack={pack}
            chosen={billing.package === pack.id}
            itemCount={itemCount}
            onChoose={() => setField('package', pack.id)}
          />
        ))}
      </div>

      {/* Optional: left off the bill when the business brings its own photos and prices */}
      <label className="optional-fee">
        <input
          type="checkbox"
          checked={billing.photosAndPrices}
          onChange={(e) => setField('photosAndPrices', e.target.checked)}
        />
        <span>
          <strong>{t('form.service', { price: formatPrice(chosenPackage.service, lang) })}</strong>
          <span className="muted">{t('form.serviceHint')}</span>
        </span>
      </label>

      <p className="muted">
        {t('form.setupPrice', { price: formatPrice(SETUP_PRICE, lang) })} ·{' '}
        {t('form.billTotal', { total: formatPrice(billTotal(billLines(form)), lang) })}
      </p>
    </section>
  )
}

export default PackageSection
