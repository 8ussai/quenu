import { formatDate, formatPrice } from '../../config.js'

function countItems(business) {
  return business.categories.reduce((sum, c) => sum + c.items.length, 0)
}

// A short number for the bill, made from the business id, like Q-2026-8B5B
export function billNumber(business) {
  return `Q-${new Date().getFullYear()}-${business._id.slice(-4).toUpperCase()}`
}

function Bill({ business }) {
  const { fixedPrice, installationPerItem, annualPrice } = business.billing
  const itemCount = countItems(business)

  const lines = [{ label: 'إعداد المنيو الرقمي ورمز QR', quantity: 1, price: fixedPrice }]
  if (installationPerItem > 0) {
    lines.push({ label: 'تركيب الأصناف', quantity: itemCount, price: installationPerItem })
  }
  lines.push({ label: 'الاشتراك السنوي', quantity: 1, price: annualPrice })

  const total = lines.reduce((sum, line) => sum + line.quantity * line.price, 0)

  return (
    <div className="doc">
      <header className="doc-header">
        <img src="/logo/logo-ar.svg" alt="كوينو" className="doc-logo" />
        <div className="doc-meta">
          <h1>فاتورة</h1>
          <span>رقم: <bdi>{billNumber(business)}</bdi></span>
          <span>التاريخ: {formatDate(new Date())}</span>
        </div>
      </header>

      <section className="doc-parties">
        <div>
          <h3>إلى</h3>
          <p><strong>{business.name}</strong></p>
          <p>{business.owner.name}</p>
          <p><bdi>{business.owner.phone}</bdi></p>
          <p><bdi>{business.owner.email}</bdi></p>
        </div>
        <div>
          <h3>مدة الاشتراك</h3>
          <p>من {formatDate(business.contract.startDate)}</p>
          <p>إلى {formatDate(business.contract.endDate)}</p>
        </div>
      </section>

      <table className="doc-table">
        <thead>
          <tr>
            <th>الوصف</th>
            <th>الكمية</th>
            <th>السعر</th>
            <th>المجموع</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.label}>
              <td>{line.label}</td>
              <td>{line.quantity}</td>
              <td>{formatPrice(line.price)}</td>
              <td>{formatPrice(line.quantity * line.price)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan="3">المجموع الكلي</td>
            <td>{formatPrice(total)}</td>
          </tr>
        </tfoot>
      </table>

      <p className="doc-note">الاشتراك السنوي بيتجدد كل سنة بنفس السعر إلا إذا اتفقنا على غير هيك.</p>

      <footer className="doc-footer">
        <span>كوينو · منيو رقمي للمشاريع الصغيرة</span>
        <bdi>qu-enu.com</bdi>
      </footer>
    </div>
  )
}

export default Bill
