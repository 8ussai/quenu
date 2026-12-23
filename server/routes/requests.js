const express = require('express')
const Request = require('../models/Request')
const { BUSINESS_TYPES } = require('../constants')
const { badRequest } = require('../utils/httpError')

const NAME_MAX = 100
const PHONE_MAX = 30
const EMAIL_MAX = 100
const MESSAGE_MAX = 1000

// The trimmed text, or null when it is missing, empty or longer than max
function requiredText(value, max) {
  if (typeof value !== 'string') {
    return null
  }
  const text = value.trim()
  return text && text.length <= max ? text : null
}

// The join form on the home page
const router = express.Router()

router.post('/', async (req, res) => {
  const body = req.body || {}

  const businessName = requiredText(body.businessName, NAME_MAX)
  const ownerName = requiredText(body.ownerName, NAME_MAX)
  const phone = requiredText(body.phone, PHONE_MAX)
  const email = requiredText(body.email, EMAIL_MAX)
  const type = BUSINESS_TYPES.includes(body.type) ? body.type : null
  const message = typeof body.message === 'string' ? body.message.trim() : ''

  if (!businessName || !ownerName || !phone || !email || !type) {
    throw badRequest('REQUIRED_FIELDS', 'businessName, ownerName, phone, email and type are required')
  }
  if (message.length > MESSAGE_MAX) {
    throw badRequest('MESSAGE_TOO_LONG', `The message can be at most ${MESSAGE_MAX} characters`)
  }

  const request = await Request.create({ businessName, ownerName, phone, email, type, message })
  res.status(201).json(request)
})

module.exports = router
