import { useLanguage } from '../../i18n.jsx'
import './Menu.css'

const CARDS = [1, 2, 3, 4, 5, 6]

// Grey shapes in place of the menu while it loads
function MenuSkeleton() {
  const { t } = useLanguage()
  return (
    <div className="menu-skeleton" role="status" aria-label={t('loading')}>
      <div className="menu-skeleton-header" />
      <div className="menu-skeleton-cards">
        {CARDS.map((card) => <div key={card} />)}
      </div>
    </div>
  )
}

export default MenuSkeleton
