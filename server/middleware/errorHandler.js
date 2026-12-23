const { HttpError } = require('../utils/httpError')

const DUPLICATE_KEY = 11000 // MongoDB's code for a unique index clash (only slug is unique)

// Turns any error into the HttpError the visitor should get.
// Unknown errors become a plain 500, so no server details reach the browser.
function toHttpError(err) {
  if (err instanceof HttpError) {
    return err
  }
  if (err.type === 'entity.parse.failed') {
    return new HttpError(400, 'INVALID_JSON', 'Invalid JSON')
  }
  if (err.type === 'entity.too.large' || err.code === 'LIMIT_FILE_SIZE') {
    return new HttpError(413, 'TOO_LARGE', 'Request too large')
  }
  if (err.name === 'ValidationError') {
    return new HttpError(400, 'VALIDATION', err.message)
  }
  if (err.code === DUPLICATE_KEY) {
    return new HttpError(409, 'SLUG_TAKEN', 'Slug already exists')
  }
  return null
}

// The last middleware: every error thrown in a route ends up here
// (Express 5 also catches errors from async routes).
// Express needs all four parameters to know this is an error handler
function errorHandler(err, req, res, _next) {
  const httpError = toHttpError(err)
  if (httpError) {
    return res.status(httpError.status).json({ code: httpError.code, message: httpError.message })
  }
  console.error(err)
  res.status(500).json({ code: 'SERVER_ERROR', message: 'Server error' })
}

module.exports = { errorHandler, toHttpError }
