const sameEmail = require('../utils/sameEmail')
const { HttpError } = require('../utils/httpError')

// Lets the request through only when the x-admin-email header is the admin's email
function adminAuth(req, res, next) {
  if (!sameEmail(req.headers['x-admin-email'], process.env.ADMIN_EMAIL)) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Unauthorized')
  }
  next()
}

module.exports = adminAuth
