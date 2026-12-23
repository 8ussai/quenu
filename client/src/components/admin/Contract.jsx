import { useState } from 'react'
import { translate } from '../../translations.js'
import { SITE_DOMAIN, SITE_URL } from '../../config.js'
import { formatDate, formatPrice, localName, yearsLabel } from '../../format.js'
import { logoFor } from '../../assets.js'
import DocFooter from './DocFooter.jsx'
import { SETUP_PRICE, businessPackage, hasService } from '../../prices.js'

// ---------------------------------------------------------------
// PLACEHOLDER WORDING: replace these terms with your real contract.
// Each term is one numbered paragraph, in Arabic and in English.
// ---------------------------------------------------------------
function contractTerms(business, menuUrl, ownerUrl, lang) {
  const date = (value) => formatDate(value, lang)
  const price = (amount) => formatPrice(amount, lang)
  const { contract, owner } = business
  const pack = businessPackage(business)
  const yearsText = yearsLabel(contract.years || 1, (key, values) => translate(lang, key, values))

  if (lang === 'en') {
    return [
      `This contract runs for ${yearsText}, from ${date(contract.startDate)} to ${date(contract.endDate)}.`,
      `The first party sets up a digital menu for the second party at ${menuUrl}, with its own QR code.`,
      `The second party pays a one-time menu setup fee of ${price(SETUP_PRICE)}, for the "${translate('en', `package.${pack.id}`)}" package (${translate('en', `package.${pack.id}Items`)}).`,
      hasService(business)
        ? `The first party takes the product photos and compiles the prices, for a one-time fee of ${price(pack.service)}.`
        : 'The second party provides its own product photos and prices, so no photography or price compilation fee is charged.',
      `The second party pays an annual subscription of ${price(pack.annual)} for each year of the contract.`,
      `The second party can change its menu itself (categories, items, prices and photos) at ${ownerUrl}, by signing in with the email ${owner.email}. Any other change (logo, colour, link or package) is made by the first party at the second party's request.`,
      'The second party is responsible for the accuracy of the prices and information it sends, and for its right to use the logo and photos.',
      `The menu stays online until ${date(business.expiresAt)}. If the subscription is not renewed, it is taken offline after that date.`,
      'Either party may end the contract with 30 days\' written notice. Fees already paid for the current period are not refunded.',
    ]
  }

  return [
    `مدة هذا العقد ${yearsText}، من ${date(contract.startDate)} إلى ${date(contract.endDate)}.`,
    `يلتزم الطرف الأول بتجهيز منيو رقمي للطرف الثاني على الرابط ${menuUrl}، مع رمز QR خاص فيه.`,
    `يدفع الطرف الثاني رسوم إعداد المنيو قيمتها ${price(SETUP_PRICE)} تُدفع مرة واحدة، حسب "${translate('ar', `package.${pack.id}`)}" (${translate('ar', `package.${pack.id}Items`)}).`,
    hasService(business)
      ? `يلتزم الطرف الأول بتصوير المنتجات وتجميع الأسعار، مقابل رسوم قيمتها ${price(pack.service)} تُدفع مرة واحدة.`
      : 'يقدّم الطرف الثاني صور المنتجات والأسعار بنفسه، فلا توجد رسوم تصوير أو تجميع أسعار.',
    `يدفع الطرف الثاني اشتراكاً سنوياً قيمته ${price(pack.annual)} عن كل سنة من مدة العقد.`,
    `يقدر الطرف الثاني يعدّل المنيو بنفسه (الأقسام والأصناف والأسعار والصور) على الرابط ${ownerUrl}، بتسجيل الدخول بالبريد ${owner.email}. أي تعديل ثاني (الشعار أو اللون أو الرابط أو الباقة) بيتم عن طريق الطرف الأول بناءً على طلب الطرف الثاني.`,
    'الطرف الثاني مسؤول عن صحة الأسعار والمعلومات اللي بيرسلها، وعن حقه باستخدام الشعار والصور.',
    `بيبقى المنيو ظاهر لغاية ${date(business.expiresAt)}، وإذا ما تجدد الاشتراك بيتوقف عرضه بعد هذا التاريخ.`,
    'لأي طرف إنهاء العقد بإشعار مكتوب قبل 30 يوم، ولا تسترد الرسوم المدفوعة عن المدة الحالية.',
  ]
}

// lang: the language the contract is printed in ('ar' or 'en')
function Contract({ business, lang }) {
  const [today] = useState(() => new Date())
  const t = (key, values) => translate(lang, key, values)
  const menuUrl = `${SITE_URL.replace(/^https?:\/\//, '')}/${business.slug}`
  const terms = contractTerms(business, menuUrl, `${menuUrl}/owner`, lang)
  const dots = '............................'

  return (
    <div className="doc" lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <header className="doc-header">
        <img src={logoFor(lang)} alt="quenu" className="doc-logo" />
        <div className="doc-meta">
          <h1>{t('doc.contract')}</h1>
          <span>{t('doc.date')}: {formatDate(today, lang)}</span>
        </div>
      </header>

      <section className="doc-parties">
        <div>
          <h3>{t('doc.party1')}</h3>
          <p><strong>{t('doc.quenu')}</strong></p>
          <p>{t('doc.tagline')}</p>
          <p><bdi>{SITE_DOMAIN}</bdi></p>
        </div>
        <div>
          <h3>{t('doc.party2')}</h3>
          <p><strong>{business.owner.name}</strong></p>
          <p>{t('doc.ownerOf', { type: t(`type.${business.type}`).toLowerCase(), name: localName(business.name, lang) })}</p>
          <p><bdi>{business.owner.phone}</bdi> · <bdi>{business.owner.email}</bdi></p>
        </div>
      </section>

      <h2 className="doc-section-title">{t('doc.terms')}</h2>
      <ol className="doc-terms">
        {terms.map((term) => <li key={term}><bdi>{term}</bdi></li>)}
      </ol>

      <section className="doc-signatures">
        <div>
          <h3>{t('doc.party1')}</h3>
          <p>{t('doc.name')}: {dots}</p>
          <p>{t('doc.signature')}: {dots}</p>
          <p>{t('doc.date')}: {dots}</p>
        </div>
        <div>
          <h3>{t('doc.party2')}</h3>
          <p>{t('doc.name')}: {business.owner.name}</p>
          <p>{t('doc.signature')}: {dots}</p>
          <p>{t('doc.date')}: {dots}</p>
        </div>
      </section>

      <DocFooter text={t('doc.footer')} />
    </div>
  )
}

export default Contract
