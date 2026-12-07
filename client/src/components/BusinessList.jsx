import { Link } from 'react-router-dom'

function BusinessList({ title, businesses, loading }) {
  return (
    <div>
      <h1>{title}</h1>

      {loading && <p>جاري التحميل...</p>}

      {!loading && businesses.length === 0 && <p>لا يوجد شيء هنا حالياً.</p>}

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
