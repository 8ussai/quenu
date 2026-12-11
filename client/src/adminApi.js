// Calls to /api/admin with the saved admin email.
// The email is kept in sessionStorage, so it is forgotten when the tab is closed.

const KEY = 'adminEmail'

export function getEmail() {
  return sessionStorage.getItem(KEY)
}

function saveEmail(email) {
  sessionStorage.setItem(KEY, email)
}

export function clearEmail() {
  sessionStorage.removeItem(KEY)
}

// Checks the email with the server and saves it if it is right.
// Returns true or false; throws if the server can't be reached.
export async function loginAdmin(email) {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'x-admin-email': email },
  })
  if (res.ok) saveEmail(email)
  return res.ok
}

// Reads the server's answer. Throws an error (with err.status) if the request failed.
// On 401 the email is cleared and the page goes back to the login screen.
async function handleResponse(res) {
  if (res.status === 401) {
    clearEmail()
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
  const headers = { 'x-admin-email': getEmail() }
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
    headers: { 'x-admin-email': getEmail() },
    body: formData,
  })
  const data = await handleResponse(res)
  return data.path
}
