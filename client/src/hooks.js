import { useEffect, useState } from 'react'
import { fetchBusiness } from './publicApi.js'

// Loads one business's public menu.
// status: loading, ready, notFound, expired or error
export function useBusiness(slug) {
  const [result, setResult] = useState({ slug: null }) // the last answer, and the slug it is for

  useEffect(() => {
    let current = true // a late answer for an old slug must not replace the new one
    fetchBusiness(slug).then((answer) => {
      if (current) setResult({ slug, ...answer })
    })
    return () => {
      current = false
    }
  }, [slug])

  // an answer for another slug is old: the new one is still loading
  if (result.slug !== slug) return { status: 'loading', business: null }
  return { status: result.status, business: result.business || null }
}

// Calls onEscape when the Escape key is pressed (to close a window)
export function useEscapeKey(onEscape) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onEscape()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onEscape])
}

// Sets the browser tab's title while title is not empty
export function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = `${title} · quenu`
  }, [title])
}
