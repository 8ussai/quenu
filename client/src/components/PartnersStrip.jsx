import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { localName } from '../format.js'

// From this many partners on, the strip moves by itself
const MOVING_FROM = 6

// How fast the strip moves by itself, in pixels per second
const SPEED = 50

// A drag shorter than this (in pixels) is still a click
const DRAG_FROM = 5

// Moves the track inside box by itself, and lets it be dragged with the mouse or a finger.
// The track holds the list twice: when the first copy has moved out, the second one is in its place,
// so the strip jumps back by one copy and nobody sees it.
// Starts again when lang changes, because the direction flips.
function useMovingStrip(boxRef, trackRef, moving, lang) {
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
  }, [boxRef, trackRef, moving, lang])
}

// Partners in one row that moves by itself once there are enough of them
function PartnersStrip({ businesses, lang }) {
  const moving = businesses.length >= MOVING_FROM
  const boxRef = useRef(null)
  const trackRef = useRef(null)

  useMovingStrip(boxRef, trackRef, moving, lang)

  function cards(copy) {
    return businesses.map((business) => {
      const name = localName(business.name, lang)
      return (
        <Link
          to={`/${business.slug}`}
          className="partner"
          key={`${copy}-${business._id}`}
          title={name}
          draggable={false}
          aria-hidden={copy === 1 ? true : undefined}
          tabIndex={copy === 1 ? -1 : undefined}
        >
          <img src={business.logo} alt={name} draggable={false} />
          <span>{name}</span>
        </Link>
      )
    })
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

export default PartnersStrip
