// Calls to the public API, which needs no login.

// Gets the public list of businesses. Always gives an array (empty if the server fails),
// so a page that lists them never breaks.
export async function fetchBusinesses() {
  try {
    const res = await fetch('/api/businesses')
    const data = await res.json()
    return res.ok && Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Gets one business's public menu.
// Returns { status, business }: status is ready, notFound, expired or error.
export async function fetchBusiness(slug) {
  try {
    const res = await fetch(`/api/businesses/${encodeURIComponent(slug)}`)
    if (res.status === 404) return { status: 'notFound' }
    if (res.status === 410) return { status: 'expired' }
    if (!res.ok) return { status: 'error' }
    return { status: 'ready', business: await res.json() }
  } catch {
    return { status: 'error' }
  }
}
