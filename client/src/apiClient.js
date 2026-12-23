// A client for an API that is protected by an email header (the admin and the owner pages).
// The email is kept in sessionStorage, so it is forgotten when the tab is closed.
//
// baseUrl: like '/api/admin'
// emailHeader: the header the server checks, like 'x-admin-email'
// storageKey: where the email is kept in sessionStorage
export function createApiClient({ baseUrl, emailHeader, storageKey }) {
  function getEmail() {
    return sessionStorage.getItem(storageKey)
  }

  function clearEmail() {
    sessionStorage.removeItem(storageKey)
  }

  // Checks the email with the server and saves it if it is right.
  // Returns { ok, expired }. Throws if the server can't be reached.
  async function login(email) {
    const res = await fetch(`${baseUrl}/login`, { method: 'POST', headers: { [emailHeader]: email } })
    if (res.ok) sessionStorage.setItem(storageKey, email)
    return { ok: res.ok, expired: res.status === 403 }
  }

  // Reads the server's answer. Throws an error with err.status and err.code if the request failed.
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
      error.code = data.code
      throw error
    }
    return data
  }

  // Sends a request; a body is sent as JSON
  async function request(path, options = {}) {
    const headers = { [emailHeader]: getEmail() }
    if (options.body) headers['Content-Type'] = 'application/json'

    const res = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    })
    return handleResponse(res)
  }

  // Uploads one image and returns its path, like "/uploads/123-logo.png"
  async function uploadImage(file) {
    const formData = new FormData()
    formData.append('image', file)

    const res = await fetch(`${baseUrl}/upload`, {
      method: 'POST',
      headers: { [emailHeader]: getEmail() },
      body: formData,
    })
    const data = await handleResponse(res)
    return data.path
  }

  return { getEmail, clearEmail, login, request, uploadImage }
}
