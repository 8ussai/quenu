const path = require('path')
const fs = require('fs/promises')
const Business = require('../models/Business')
const { MAX_ITEMS } = require('../constants')
const { badRequest } = require('./httpError')

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads')

function isObject(value) {
  return Boolean(value) && typeof value === 'object'
}

// Every image path a business uses: its logo, its cover photo and its item photos
function getImages(business) {
  const categoryItems = (business.categories || []).flatMap((category) => category.items || [])
  const allItems = categoryItems.concat(business.items || [])
  return [business.logo, business.design?.cover, ...allItems.map((item) => item.image)].filter(Boolean)
}

// Deletes an uploaded image, unless a business still uses it
async function deleteIfUnused(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/')) {
    return
  }

  const used = await Business.exists({
    $or: [
      { logo: imagePath },
      { 'design.cover': imagePath },
      { 'categories.items.image': imagePath },
      { 'items.image': imagePath },
    ],
  })
  if (used) {
    return
  }

  try {
    await fs.unlink(path.join(UPLOADS_DIR, path.basename(imagePath)))
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err
    }
  }
}

// Deletes the images that were in oldImages but are not in newImages
async function deleteRemovedImages(oldImages, newImages) {
  const kept = new Set(newImages)
  for (const image of new Set(oldImages)) {
    if (!kept.has(image)) {
      await deleteIfUnused(image)
    }
  }
}

// A missing price is allowed; Mongoose reports it as required
function isValidPrice(value) {
  if (value === undefined) {
    return true
  }
  const price = Number(value)
  return Number.isFinite(price) && price >= 0
}

function listOrEmpty(value, message) {
  const list = value === undefined ? [] : value
  if (!Array.isArray(list)) {
    throw badRequest('INVALID_MENU', message)
  }
  return list
}

function parseCategory(category) {
  if (!isObject(category)) {
    throw badRequest('INVALID_MENU', 'Invalid category')
  }
  return { ...category, items: listOrEmpty(category.items, 'Category items must be an array') }
}

function checkItem(item) {
  if (!isObject(item)) {
    throw badRequest('INVALID_MENU', 'Invalid item')
  }
  if (!isValidPrice(item.price)) {
    throw badRequest('INVALID_PRICE', 'Price must be a number of 0 or more')
  }
}

// Reads the menu out of a request body: { categories, items }.
// Missing lists become empty ones; the body itself is not changed.
// Throws a 400 HttpError when the menu is not valid or too big for the package.
function parseMenu(body, packageName) {
  if (!isObject(body)) {
    throw badRequest('INVALID_BODY', 'Invalid body')
  }

  const categories = listOrEmpty(body.categories, 'categories and items must be arrays').map(parseCategory)
  const items = listOrEmpty(body.items, 'categories and items must be arrays')

  if (categories.length > 0 && items.length > 0) {
    throw badRequest('MIXED_MENU', 'Items must be inside a category when the menu has categories')
  }

  const allItems = categories.flatMap((category) => category.items).concat(items)
  allItems.forEach(checkItem)

  if (allItems.length > MAX_ITEMS[packageName]) {
    throw badRequest('TOO_MANY_ITEMS', 'Too many items for this package')
  }

  return { categories, items }
}

module.exports = { UPLOADS_DIR, getImages, deleteIfUnused, deleteRemovedImages, parseMenu }
