const express = require('express')
const Business = require('../models/Business')
const { BUSINESS_TYPES } = require('../constants')
const { HttpError, notFound } = require('../utils/httpError')

// The public side: the list of businesses and one business's menu
const router = express.Router()

router.get('/', async (req, res) => {
  const filter = { expiresAt: { $gt: new Date() } }
  if (BUSINESS_TYPES.includes(req.query.type)) {
    filter.type = req.query.type
  }

  const oldestFirst = await Business.find(filter).select('name slug type logo expiresAt').sort({ createdAt: 1 })
  res.json(oldestFirst)
})

router.get('/:slug', async (req, res) => {
  const business = await Business.findOne({ slug: req.params.slug }).select('-owner -billing -contract')
  if (!business) {
    throw notFound()
  }
  if (business.expiresAt <= new Date()) {
    throw new HttpError(410, 'EXPIRED', 'Expired')
  }
  res.json(business)
})

module.exports = router
