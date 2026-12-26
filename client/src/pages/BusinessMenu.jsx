import { useParams } from 'react-router-dom'
import MenuMessage from '../components/MenuMessage.jsx'
import MenuNotFound from '../components/MenuNotFound.jsx'
import MenuSkeleton from '../components/menu/MenuSkeleton.jsx'
import MenuView from '../components/menu/MenuView.jsx'
import { localName } from '../format.js'
import { useBusiness, useDocumentTitle } from '../hooks.js'
import { useLanguage } from '../i18n.jsx'
import './BusinessMenu.css'

// The public menu page, /:slug
function BusinessMenu() {
  const { slug } = useParams()
  const { t, lang } = useLanguage()
  const { business, status } = useBusiness(slug)

  // the tab title follows the chosen language
  useDocumentTitle(business ? localName(business.name, lang) : '')

  if (status === 'loading') return <MenuSkeleton />
  if (status === 'notFound') return <MenuNotFound slug={slug} />
  if (status === 'expired') return <MenuMessage title={t('menu.expiredTitle')} text={t('menu.expiredText')} />
  if (status === 'error') return <MenuMessage title={t('menu.errorTitle')} text={t('menu.errorText')} />

  return <MenuView business={business} key={slug} />
}

export default BusinessMenu
