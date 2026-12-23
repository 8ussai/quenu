const sameEmail = require('../utils/sameEmail')
const Business = require('../models/Business')
const { HttpError } = require('../utils/httpError')

// Lets the request through only when the x-owner-email header is the email of
// the business in the address (/api/owner/:slug). Puts the business on req.business.
async function ownerAuth(req, res, next) {
  const business = await Business.findOne({ slug: req.params.slug })

  if (!business || !sameEmail(req.headers['x-owner-email'], business.owner.email)) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Unauthorized')
  }
  if (business.expiresAt <= new Date()) {
    throw new HttpError(403, 'EXPIRED', 'Expired')
  }

  req.business = business
  next()
}

module.exports = ownerAuth
