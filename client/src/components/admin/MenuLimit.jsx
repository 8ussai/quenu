import { useLanguage } from '../../i18n.jsx'

// "12 items" or "12 / 100 items" next to the menu heading, red when over the limit
export function ItemCount({ count, max, tooMany }) {
  const { t } = useLanguage()
  return (
    <span className={tooMany ? 'danger-text' : 'muted'}>
      {max === null ? t('form.itemCount', { count }) : t('form.itemCountOf', { count, max })}
    </span>
  )
}

// Under the menu editor, once no more items can be added:
// an error when the menu is over the limit, a hint when it is exactly at it
export function LimitNote({ tooMany, tooManyText, limitReachedText }) {
  return (
    <p className={tooMany ? 'error limit-note' : 'muted limit-note'}>
      {tooMany ? tooManyText : limitReachedText}
    </p>
  )
}
