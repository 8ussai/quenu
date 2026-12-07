import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './BusinessMenu.css'

const CURRENCY = 'د.أ'

function formatPrice(price) {
  return `${Number(price).toFixed(2)} ${CURRENCY}`
}

function BusinessMenu() {
  const { slug } = useParams()
  const [business, setBusiness] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | notFound | expired | error

  useEffect(() => {
    setStatus('loading')

    fetch(`/api/businesses/${slug}`)
      .then(async (res) => {
        if (res.status === 404) return setStatus('notFound')
        if (res.status === 410) return setStatus('expired')
        if (!res.ok) return setStatus('error')

        const data = await res.json()
        setBusiness(data)
        setStatus('ready')
        document.title = `${data.name} · quenu`
      })
      .catch(() => setStatus('error'))
  }, [slug])

  if (status === 'loading') {
    return <div className="menu-message"><p>جاري التحميل...</p></div>
  }

  if (status !== 'ready') {
    const messages = {
      notFound: { title: 'المنيو غير موجود', text: 'تأكد من الرابط أو امسح رمز QR مرة ثانية.' },
      expired: { title: 'انتهت صلاحية هذا المنيو', text: 'تواصل مع صاحب المشروع لتجديد الاشتراك.' },
      error: { title: 'صار خطأ', text: 'حاول مرة ثانية بعد شوي.' },
    }
    const message = messages[status]

    return (
      <div className="menu-message">
        <img src="/logo/symbol.svg" alt="" className="menu-message-icon" />
        <h1>{message.title}</h1>
        <p>{message.text}</p>
        <Link to="/home">الصفحة الرئيسية</Link>
      </div>
    )
  }

  return (
    <div className={`menu theme-${business.theme}`}>
      <header className="menu-header">
        <img src={business.logo} alt={business.name} className="menu-logo" />
        <h1>{business.name}</h1>
      </header>

      {business.categories.length > 1 && (
        <nav className="menu-tabs">
          {business.categories.map((category) => (
            <a href={`#category-${category._id}`} key={category._id}>
              {category.name}
            </a>
          ))}
        </nav>
      )}

      <main className="menu-body">
        {business.categories.length === 0 && <p className="menu-empty">المنيو فاضي حالياً.</p>}

        {business.categories.map((category) => (
          <section className="menu-category" id={`category-${category._id}`} key={category._id}>
            <h2>{category.name}</h2>

            <div className="menu-items">
              {category.items.map((item) => (
                <div className="menu-item" key={item._id}>
                  {item.image && <img src={item.image} alt={item.name} className="menu-item-image" />}

                  <div className="menu-item-info">
                    <h3>{item.name}</h3>
                    {item.description && <p>{item.description}</p>}
                    <span className="menu-item-price">{formatPrice(item.price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="menu-footer">
        <Link to="/home">
          <img src={business.theme === 'dark' ? '/logo/logo-en-light.svg' : '/logo/logo-en.svg'} alt="quenu" />
        </Link>
      </footer>
    </div>
  )
}

export default BusinessMenu
