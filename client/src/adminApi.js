// Calls to /api/admin with the saved password.
// The password is kept in sessionStorage, so it is forgotten when the tab is closed.

const KEY = 'adminPassword'

export function getPassword() {
  return sessionStorage.getItem(KEY)
}

export function savePassword(password) {
  sessionStorage.setItem(KEY, password)
}

export function clearPassword() {
  sessionStorage.removeItem(KEY)
}

// Throws an error with the server's message if the request fails.
// On 401 the password is cleared and the page goes back to the login screen.
export async function adminFetch(path, options = {}) {
  const headers = { 'x-admin-password': getPassword() }
  if (options.body) headers['Content-Type'] = 'application/json'

  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  if (res.status === 401) {
    clearPassword()
    window.location.reload()
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Request failed')
  return data
}
