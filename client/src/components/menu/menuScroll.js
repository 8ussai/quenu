import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

// From this width (in pixels) the menu uses its laptop layout; menu.css has the same number
const WIDE_FROM = 800

// While a tapped category scrolls into place, the tabs don't follow the scroll
const JUMP_MS = 900

function calmMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// What scrolls the menu: the page itself, or the frame of the preview in the admin form
function scrollerOf(element) {
  return element.closest('[data-menu-scroller]') || document.scrollingElement
}

function topOf(scroller) {
  return scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top
}

// The preview is drawn smaller than its real size; this is how much
function scaleOf(element) {
  return element.getBoundingClientRect().width / element.offsetWidth || 1
}

// Scrolls back up to an element if its top has gone off the screen.
// (scrollIntoView would also move the page around the preview.)
export function scrollBackTo(element) {
  const scroller = scrollerOf(element)
  const above = (element.getBoundingClientRect().top - topOf(scroller)) / scaleOf(element)
  if (above < 0) scroller.scrollBy({ top: above, behavior: 'instant' })
}

// true when the menu has room for the laptop layout
export function useIsWide(ref) {
  const [wide, setWide] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    const measure = () => setWide(element.offsetWidth >= WIDE_FROM)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return wide
}

// Follows the scroll: active is the index of the section being read, and jumpTo(index) scrolls to one.
// rootRef: the menu, barRef: the bar that stays at the top on phones.
// watching: false while searching, when the sections on the page are not the whole menu
export function useActiveSection({ rootRef, barRef, wide, watching }) {
  const [active, setActive] = useState(0)
  const jumpingUntil = useRef(0)

  // the space at the top that sections scroll under, in pixels
  const barHeight = useCallback(() => (wide ? 0 : barRef.current?.offsetHeight || 0), [wide, barRef])

  useEffect(() => {
    if (!watching) return
    const root = rootRef.current
    const scroller = scrollerOf(root)
    const target = scroller === document.scrollingElement ? window : scroller
    let frame = 0

    function follow() {
      frame = 0
      if (Date.now() < jumpingUntil.current) return
      const sections = [...root.querySelectorAll('.menu-section')]
      if (sections.length === 0) return

      const line = topOf(scroller) + (barHeight() + 80) * scaleOf(root)
      const passed = sections.filter((section) => section.getBoundingClientRect().top <= line).length
      const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4
      setActive(atEnd ? sections.length - 1 : Math.max(0, passed - 1))
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(follow)
    }

    target.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      target.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [rootRef, barHeight, watching])

  const jumpTo = useCallback((index) => {
    const root = rootRef.current
    const section = root.querySelectorAll('.menu-section')[index]
    if (!section) return
    const scroller = scrollerOf(root)
    const distance = () => (section.getBoundingClientRect().top - topOf(scroller)) / scaleOf(root) - barHeight()

    jumpingUntil.current = Date.now() + JUMP_MS
    setActive(index)

    const far = Math.abs(distance()) > scroller.clientHeight * 4
    if (!far && !calmMotion()) {
      scroller.scrollBy({ top: distance(), behavior: 'smooth' })
      return
    }

    // Far away: go there at once. The items on the way get their real height only now,
    // so correct the position a few times.
    let tries = 0
    function correct() {
      scroller.scrollBy({ top: distance(), behavior: 'instant' })
      if (++tries < 5) requestAnimationFrame(correct)
    }
    correct()
  }, [rootRef, barHeight])

  return { active, jumpTo }
}

// Keeps the chosen tab in view inside the row (or column) of tabs
export function useTabInView(tabsRef, active) {
  useEffect(() => {
    const tabs = tabsRef.current
    const tab = tabs?.children[active]
    if (!tab) return
    const box = tabs.getBoundingClientRect()
    const rect = tab.getBoundingClientRect()
    const scale = scaleOf(tabs)
    tabs.scrollBy({
      left: (rect.left + rect.width / 2 - box.left - box.width / 2) / scale,
      top: (rect.top + rect.height / 2 - box.top - box.height / 2) / scale,
      behavior: calmMotion() ? 'instant' : 'smooth',
    })
  }, [tabsRef, active])
}
