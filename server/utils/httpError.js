// An error with an HTTP status and a code the client can check.
// Throw it from a route and the error handler in index.js sends
// { code, message } with the status.
// The client looks at the code, never at the message text.
class HttpError extends Error {
  constructor(status, code, message) {
    super(message)
    this.status = status
    this.code = code
  }
}

function badRequest(code, message) {
  return new HttpError(400, code, message)
}

function notFound(message = 'Not found') {
  return new HttpError(404, 'NOT_FOUND', message)
}

module.exports = { HttpError, badRequest, notFound }
