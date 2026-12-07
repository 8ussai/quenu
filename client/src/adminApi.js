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

// Reads the server's answer. Throws an error (with err.status) if the request failed.
// On 401 the password is cleared and the page goes back to the login screen.
async function handleResponse(res) {
  if (res.status === 401) {
    clearPassword()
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

export async function adminFetch(path, options = {}) {
  const headers = { 'x-admin-password': getPassword() }
  if (options.body) headers['Content-Type'] = 'application/json'

  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  return handleResponse(res)
}

// Uploads one image and returns its path, like "/uploads/123-logo.png".
export async function uploadImage(file) {
  const formData = new FormData()
  formData.append('image', file)

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: { 'x-admin-password': getPassword() },
    body: formData,
  })
  const data = await handleResponse(res)
  return data.path
}
