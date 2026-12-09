import { useEffect, useRef } from 'react'

// A thin line at the top of every page that fills up as you scroll down.
// It takes the place of the browser's scrollbar, which index.css hides.
function ScrollLine() {
  const line = useRef(null)

  useEffect(() => {
    function update() {
      const page = document.documentElement
      const room = page.scrollHeight - window.innerHeight // how far the page can scroll
      const done = room > 0 ? window.scrollY / room : 0
      line.current.style.transform = `scaleX(${Math.min(Math.max(done, 0), 1)})`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    // the page grows or shrinks when a menu loads or you open another page
    const watcher = new ResizeObserver(update)
    watcher.observe(document.body)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      watcher.disconnect()
    }
  }, [])

  return <div className="scroll-line" ref={line} aria-hidden="true" />
}

export default ScrollLine
