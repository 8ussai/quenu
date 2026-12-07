import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n.jsx'

function BusinessList({ title, businesses, loading }) {
  const { t } = useLanguage()

  return (
    <div>
      <h1>{title}</h1>

      {loading && <p>{t('loading')}</p>}

      {!loading && businesses.length === 0 && <p>{t('list.empty')}</p>}

      <div className="business-grid">
        {businesses.map((business) => (
          <Link to={`/${business.slug}`} className="card business-card" key={business._id}>
            <img src={business.logo} alt={business.name} />
            <span>{business.name}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default BusinessList
