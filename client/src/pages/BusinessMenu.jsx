import { useParams } from 'react-router-dom'

function BusinessMenu() {
  const { slug } = useParams()

  return (
    <div className="page">
      <h1>{slug}</h1>
    </div>
  )
}

export default BusinessMenu
