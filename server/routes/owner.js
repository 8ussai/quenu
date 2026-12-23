const express = require('express')
const ownerAuth = require('../middleware/ownerAuth')
const { uploadImage } = require('../middleware/upload')
const { parseMenu, getImages, deleteRemovedImages } = require('../utils/menu')

// Mounted at /api/owner/:slug. The owner can only see and change the menu itself.
const router = express.Router({ mergeParams: true })

router.use(ownerAuth)

router.post('/login', (req, res) => {
  res.json({ message: 'Login successful' })
})

router.get('/menu', (req, res) => {
  const { name, slug, type, logo, theme, categories, items, billing } = req.business
  res.json({ name, slug, type, logo, theme, categories, items, package: billing.package })
})

router.put('/menu', async (req, res) => {
  const business = req.business
  const menu = parseMenu(req.body, business.billing.package)
  const oldImages = getImages(business)

  business.categories = menu.categories
  business.items = menu.items
  await business.save()

  await deleteRemovedImages(oldImages, getImages(business))
  res.json({ categories: business.categories, items: business.items })
})

router.post('/upload', uploadImage)

module.exports = router
