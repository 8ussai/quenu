// Calls to /api/owner/<slug> with the owner's saved email.
// The email is kept in sessionStorage (one per business), so it is forgotten when the tab is closed.

function key(slug) {
  return `ownerEmail:${slug}`
}

export function getOwnerEmail(slug) {
  return sessionStorage.getItem(key(slug))
}

export function clearOwnerEmail(slug) {
  sessionStorage.removeItem(key(slug))
}

// Checks the email with the server and saves it if it is right.
// Returns the status: 200 logged in, 401 wrong email, 403 expired. Throws if the server can't be reached.
export async function loginOwner(slug, email) {
  const res = await fetch(`/api/owner/${encodeURIComponent(slug)}/login`, {
    method: 'POST',
    headers: { 'x-owner-email': email },
  })
  if (res.ok) sessionStorage.setItem(key(slug), email)
  return res.status
}

// Reads the server's answer. Throws an error (with err.status) if the request failed.
// On 401 the email is cleared and the page goes back to the login screen.
async function handleResponse(slug, res) {
  if (res.status === 401) {
    clearOwnerEmail(slug)
    window.location.reload()
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = new Error(data.message || 'Request failed')
    error.status = res.status
    throw error
  }
  return data
}

export async function ownerFetch(slug, path, options = {}) {
  const headers = { 'x-owner-email': getOwnerEmail(slug) }
  if (options.body) headers['Content-Type'] = 'application/json'

  const res = await fetch(`/api/owner/${encodeURIComponent(slug)}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  return handleResponse(slug, res)
}

// Uploads one image and returns its path, like "/uploads/123-pizza.png".
export async function uploadOwnerImage(slug, file) {
  const formData = new FormData()
  formData.append('image', file)

  const res = await fetch(`/api/owner/${encodeURIComponent(slug)}/upload`, {
    method: 'POST',
    headers: { 'x-owner-email': getOwnerEmail(slug) },
    body: formData,
  })
  const data = await handleResponse(slug, res)
  return data.path
}
