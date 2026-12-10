import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import Intro from '../components/Intro.jsx'
import Features from '../components/Features.jsx'
import Pricing from '../components/Pricing.jsx'
import Faq from '../components/Faq.jsx'
import JoinForm from '../components/JoinForm.jsx'
import InstagramIcon from '../components/InstagramIcon.jsx'
import { useLanguage } from '../i18n.jsx'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, fetchBusinesses, localName, logoFor } from '../config.js'
import { useTheme } from '../theme.jsx'
import './Home.css'

const YEAR = new Date().getFullYear() // for the copyright line

// Smooth scroll to a part of the page, without changing the address
function scrollToId(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Businesses as sidebar sublist items
function toLinks(businesses, lang) {
  return businesses.map((b) => ({ id: b._id, label: localName(b.name, lang), image: b.logo, to: `/${b.slug}` }))
}

// From this many partners on, the strip moves by itself
const MOVING_FROM = 6

// The strip shows at most this many: the ones whose subscription ends soonest
const STRIP_MAX = 30

function soonestToExpire(businesses) {
  return [...businesses]
    .sort((a, b) => new Date(a.expiresAt) - new Date(b.expiresAt))
    .slice(0, STRIP_MAX)
}

// How fast the strip moves by itself, in pixels per second
const SPEED = 50

// A drag shorter than this (in pixels) is still a click
const DRAG_FROM = 5

// Partners in one row that moves by itself, and can be dragged with the mouse or a finger.
// The list is drawn twice: when the first copy has moved out, the second one is in its place,
// so the strip jumps back by one copy and nobody sees it.
function PartnersStrip({ businesses, lang }) {
  const moving = businesses.length >= MOVING_FROM
  const boxRef = useRef(null)
  const trackRef = useRef(null)

  useEffect(() => {
    if (!moving) return
    const box = boxRef.current
    const track = trackRef.current

    // Moving forward goes left in English and right in Arabic
    const side = getComputedStyle(box).direction === 'rtl' ? 1 : -1
    const stillMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let offset = 0 // how far the strip has moved forward, in pixels
    let hovered = false
    let drag = null // { x, start, moved } while the pointer is down
    let justDragged = false // the click that ends a drag must not open a menu
    let last = performance.now()
    let frame

    function draw() {
      const copy = track.scrollWidth / 2
      offset = ((offset % copy) + copy) % copy // keep it inside one copy, also when dragged backwards
      track.style.transform = `translateX(${side * offset}px)`
    }

    function tick(now) {
      const seconds = Math.min(now - last, 100) / 1000 // no big jump after the tab was hidden
      last = now
      if (!hovered && !drag && !stillMotion) offset += SPEED * seconds
      draw()
      frame = requestAnimationFrame(tick)
    }

    function onDown(e) {
      justDragged = false
      drag = { x: e.clientX, start: offset, moved: false }
    }

    function onMove(e) {
      if (!drag) return
      const dx = e.clientX - drag.x
      if (!drag.moved && Math.abs(dx) > DRAG_FROM) {
        drag.moved = true
        box.setPointerCapture(e.pointerId) // keep following the pointer even outside the strip
        box.classList.add('dragging')
      }
      if (drag.moved) offset = drag.start + side * dx
    }

    function onUp() {
      if (drag?.moved) justDragged = true
      drag = null
      box.classList.remove('dragging')
    }

    function onClick(e) {
      if (justDragged) {
        e.preventDefault()
        e.stopPropagation()
        justDragged = false
      }
    }

    // only a mouse can hover; on phones the strip stops only while the finger is on it
    function onEnter(e) {
      if (e.pointerType === 'mouse') hovered = true
    }

    function onLeave(e) {
      if (e.pointerType === 'mouse') hovered = false
    }

    box.addEventListener('pointerdown', onDown)
    box.addEventListener('pointermove', onMove)
    box.addEventListener('pointerup', onUp)
    box.addEventListener('pointercancel', onUp)
    box.addEventListener('pointerenter', onEnter)
    box.addEventListener('pointerleave', onLeave)
    box.addEventListener('click', onClick, true)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      box.removeEventListener('pointerdown', onDown)
      box.removeEventListener('pointermove', onMove)
      box.removeEventListener('pointerup', onUp)
      box.removeEventListener('pointercancel', onUp)
      box.removeEventListener('pointerenter', onEnter)
      box.removeEventListener('pointerleave', onLeave)
      box.removeEventListener('click', onClick, true)
      track.style.transform = ''
    }
  }, [moving, lang])

  function cards(copy) {
    return businesses.map((b) => (
      <Link
        to={`/${b.slug}`}
        className="partner"
        key={`${copy}-${b._id}`}
        title={localName(b.name, lang)}
        draggable={false}
        aria-hidden={copy === 1 ? true : undefined}
        tabIndex={copy === 1 ? -1 : undefined}
      >
        <img src={b.logo} alt={localName(b.name, lang)} draggable={false} />
        <span>{localName(b.name, lang)}</span>
      </Link>
    ))
  }

  return (
    <div className={moving ? 'partners moving' : 'partners'} ref={boxRef}>
      <div className="partners-track" ref={trackRef}>
        {cards(0)}
        {moving && cards(1)}
      </div>
    </div>
  )
}

function Home() {
  const { t, lang } = useLanguage()
  const { theme } = useTheme()
  const [businesses, setBusinesses] = useState([])

  // the server sends them oldest first
  useEffect(() => {
    fetchBusinesses().then(setBusinesses)
  }, [])

  const restaurants = businesses.filter((b) => b.type === 'restaurant')
  const markets = businesses.filter((b) => b.type === 'market')

  const links = [
    { id: 'join', label: t('nav.join') },
    { id: 'restaurants', label: t('nav.restaurants'), children: toLinks(restaurants, lang) },
    { id: 'markets', label: t('nav.markets'), children: toLinks(markets, lang) },
  ]

  return (
    <div className="layout">
      <Sidebar
        links={links}
        onChange={(id) => scrollToId(id)}
        onLogoClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main className="layout-main">
        <div className="home">
          <Intro
            restaurantsCount={restaurants.length}
            marketsCount={markets.length}
            onJoin={() => scrollToId('join')}
            onPrices={() => scrollToId('pricing')}
          />

          <Features />

          <Pricing onChoose={() => scrollToId('join')} />

          {businesses.length > 0 && (
            <section className="home-section">
              <h2>{t('partners.title')}</h2>
              <PartnersStrip businesses={soonestToExpire(businesses)} lang={lang} />
            </section>
          )}

          <Faq />

          <footer className="home-footer" id="join">
            <JoinForm />

            <div className="footer-bottom">
              <img src={logoFor(lang, theme === 'dark')} alt="quenu" />
              <span>{t('footer.rights', { year: YEAR })}</span>
              <div className="footer-links">
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t('footer.instagram')}>
                  <InstagramIcon />
                  <bdi>@{INSTAGRAM_HANDLE}</bdi>
                </a>
                <bdi>qu-enu.com</bdi>
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Home
