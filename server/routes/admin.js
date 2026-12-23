const express = require('express')
const mongoose = require('mongoose')
const adminAuth = require('../middleware/adminAuth')
const { uploadImage } = require('../middleware/upload')
const Business = require('../models/Business')
const Request = require('../models/Request')
const { REQUEST_STATUSES } = require('../constants')
const { getImages, deleteRemovedImages } = require('../utils/menu')
const { parseBusiness } = require('../utils/business')
const { badRequest, notFound } = require('../utils/httpError')

const REQUESTS_PAGE_DEFAULT = 20
const REQUESTS_PAGE_MAX = 100

// Answers 404 for an :id that can't be a MongoDB id, before asking the database
function validId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw notFound()
  }
  next()
}

// "3" -> 3; anything else (or out of range) -> fallback
function pageNumber(value, fallback, max = Infinity) {
  const number = parseInt(value)
  return number >= 1 ? Math.min(number, max) : fallback
}

const router = express.Router()

router.use(adminAuth)

router.post('/login', (req, res) => {
  res.json({ message: 'Login successful' })
})

router.post('/upload', uploadImage)

router.get('/requests', async (req, res) => {
  const page = pageNumber(req.query.page, 1)
  const limit = pageNumber(req.query.limit, REQUESTS_PAGE_DEFAULT, REQUESTS_PAGE_MAX)

  const [items, total] = await Promise.all([
    Request.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Request.countDocuments(),
  ])

  res.json({ items, total, page, pages: Math.ceil(total / limit) })
})

// Only the status can change: new <-> done
router.patch('/requests/:id', validId, async (req, res) => {
  const status = req.body?.status
  if (!REQUEST_STATUSES.includes(status)) {
    throw badRequest('INVALID_STATUS', `status must be ${REQUEST_STATUSES.join(' or ')}`)
  }

  const request = await Request.findByIdAndUpdate(req.params.id, { status }, { new: true })
  if (!request) {
    throw notFound('Request not found')
  }
  res.json(request)
})

router.delete('/requests/:id', validId, async (req, res) => {
  const request = await Request.findByIdAndDelete(req.params.id)
  if (!request) {
    throw notFound('Request not found')
  }
  res.json({ message: 'Request deleted successfully' })
})

router.get('/businesses', async (req, res) => {
  const newestFirst = await Business.find().sort({ createdAt: -1 })
  res.json(newestFirst)
})

router.post('/businesses', async (req, res) => {
  const business = await Business.create(parseBusiness(req.body))
  res.status(201).json(business)
})

router.put('/businesses/:id', validId, async (req, res) => {
  const changes = parseBusiness(req.body)

  const old = await Business.findById(req.params.id)
  if (!old) {
    throw notFound('Business not found')
  }

  const updated = await Business.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true })
  if (!updated) {
    throw notFound('Business not found')
  }

  await deleteRemovedImages(getImages(old), getImages(updated))
  res.json(updated)
})

router.delete('/businesses/:id', validId, async (req, res) => {
  const business = await Business.findByIdAndDelete(req.params.id)
  if (!business) {
    throw notFound('Business not found')
  }
  await deleteRemovedImages(getImages(business), [])
  res.json({ message: 'Business deleted successfully' })
})

module.exports = router
