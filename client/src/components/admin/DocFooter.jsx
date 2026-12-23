import { INSTAGRAM_HANDLE, SITE_DOMAIN } from '../../config.js'
import InstagramIcon from '../InstagramIcon.jsx'

// The footer of the printed bill and contract
function DocFooter({ text }) {
  return (
    <footer className="doc-footer">
      <span>{text}</span>
      <span className="doc-links">
        <span className="doc-instagram">
          <InstagramIcon />
          <bdi>@{INSTAGRAM_HANDLE}</bdi>
        </span>
        <bdi>{SITE_DOMAIN}</bdi>
      </span>
    </footer>
  )
}

export default DocFooter
