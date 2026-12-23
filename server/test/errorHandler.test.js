const { test } = require('node:test')
const assert = require('node:assert/strict')
const { errorHandler, toHttpError } = require('../middleware/errorHandler')
const { HttpError } = require('../utils/httpError')

function fakeResponse() {
  return {
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
}

test('known errors become an HttpError with a code', () => {
  assert.equal(toHttpError({ type: 'entity.parse.failed' }).code, 'INVALID_JSON')
  assert.equal(toHttpError({ type: 'entity.too.large' }).status, 413)
  assert.equal(toHttpError({ code: 'LIMIT_FILE_SIZE' }).status, 413)
  assert.equal(toHttpError({ code: 11000 }).code, 'SLUG_TAKEN')
  const validation = toHttpError({ name: 'ValidationError', message: 'name: required' })
  assert.deepEqual([validation.status, validation.message], [400, 'name: required'])
})

test('errorHandler sends the status, code and message', () => {
  const res = fakeResponse()
  errorHandler(new HttpError(403, 'EXPIRED', 'Expired'), {}, res)
  assert.equal(res.statusCode, 403)
  assert.deepEqual(res.body, { code: 'EXPIRED', message: 'Expired' })
})

test('errorHandler hides unknown errors', (t) => {
  t.mock.method(console, 'error', () => {})
  const res = fakeResponse()
  errorHandler(new Error('database password is wrong'), {}, res)
  assert.equal(res.statusCode, 500)
  assert.deepEqual(res.body, { code: 'SERVER_ERROR', message: 'Server error' })
})
