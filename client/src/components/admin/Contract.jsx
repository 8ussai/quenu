import { SITE_URL, formatDate, formatPrice } from '../../config.js'

// ---------------------------------------------------------------
// PLACEHOLDER WORDING: replace these terms with your real contract.
// Each term is one numbered paragraph. "b" is the business.
// ---------------------------------------------------------------
function contractTerms(b, menuUrl) {
  const terms = [
    `مدة هذا العقد من ${formatDate(b.contract.startDate)} إلى ${formatDate(b.contract.endDate)}.`,
    `يلتزم الطرف الأول بتجهيز منيو رقمي للطرف الثاني على الرابط ${menuUrl}، مع رمز QR خاص فيه.`,
    `يدفع الطرف الثاني رسوم إعداد ثابتة قيمتها ${formatPrice(b.billing.fixedPrice)}، واشتراك سنوي قيمته ${formatPrice(b.billing.annualPrice)}.`,
  ]
  if (b.billing.installationPerItem > 0) {
    terms.push(`يدفع الطرف الثاني رسوم تركيب قيمتها ${formatPrice(b.billing.installationPerItem)} عن كل صنف يتم إضافته للمنيو.`)
  }
  terms.push(
    'أي تعديل على المنيو (الأصناف أو الأسعار أو الصور) بيتم عن طريق الطرف الأول بناءً على طلب الطرف الثاني.',
    'الطرف الثاني مسؤول عن صحة الأسعار والمعلومات اللي بيرسلها، وعن حقه باستخدام الشعار والصور.',
    `بيبقى المنيو ظاهر لغاية ${formatDate(b.expiresAt)}، وإذا ما تجدد الاشتراك بيتوقف عرضه بعد هذا التاريخ.`,
    'لأي طرف إنهاء العقد بإشعار مكتوب قبل 30 يوم، ولا تسترد الرسوم المدفوعة عن المدة الحالية.',
  )
  return terms
}

function Contract({ business }) {
  const menuUrl = `${SITE_URL.replace(/^https?:\/\//, '')}/${business.slug}`
  const terms = contractTerms(business, menuUrl)

  return (
    <div className="doc">
      <header className="doc-header">
        <img src="/logo/logo-ar.svg" alt="كوينو" className="doc-logo" />
        <div className="doc-meta">
          <h1>عقد اشتراك</h1>
          <span>التاريخ: {formatDate(new Date())}</span>
        </div>
      </header>

      <section className="doc-parties">
        <div>
          <h3>الطرف الأول</h3>
          <p><strong>كوينو</strong></p>
          <p>منيو رقمي للمشاريع الصغيرة</p>
          <p><bdi>qu-enu.com</bdi></p>
        </div>
        <div>
          <h3>الطرف الثاني</h3>
          <p><strong>{business.owner.name}</strong></p>
          <p>صاحب {business.type === 'market' ? 'سوق' : 'مطعم'} "{business.name}"</p>
          <p><bdi>{business.owner.phone}</bdi> · <bdi>{business.owner.email}</bdi></p>
        </div>
      </section>

      <h2 className="doc-section-title">بنود العقد</h2>
      <ol className="doc-terms">
        {terms.map((term) => <li key={term}>{term}</li>)}
      </ol>

      <section className="doc-signatures">
        <div>
          <h3>الطرف الأول</h3>
          <p>الاسم: ............................</p>
          <p>التوقيع: ..........................</p>
          <p>التاريخ: ..........................</p>
        </div>
        <div>
          <h3>الطرف الثاني</h3>
          <p>الاسم: {business.owner.name}</p>
          <p>التوقيع: ..........................</p>
          <p>التاريخ: ..........................</p>
        </div>
      </section>

      <footer className="doc-footer">
        <span>كوينو · منيو رقمي للمشاريع الصغيرة</span>
        <bdi>qu-enu.com</bdi>
      </footer>
    </div>
  )
}

export default Contract
