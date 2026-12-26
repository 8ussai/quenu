const fs = require('fs/promises')
const path = require('path')
const Business = require('../models/Business')
const { DAY_MS } = require('../constants')
const { UPLOADS_DIR, getImages } = require('./menu')

// A new upload is kept this long even when no business uses it yet,
// so a form that is still being filled in doesn't lose its pictures
const MIN_AGE_MS = DAY_MS

async function usedFileNames() {
  const businesses = await Business.find().select('logo design.cover categories.items.image items.image').lean()
  return new Set(businesses.flatMap(getImages).map((image) => path.basename(image)))
}

// Deletes uploaded files that no business uses and that are older than MIN_AGE_MS
async function cleanupUploads() {
  const used = await usedFileNames()
  const fileNames = await fs.readdir(UPLOADS_DIR)
  const cutoff = Date.now() - MIN_AGE_MS
  let deleted = 0

  for (const fileName of fileNames) {
    if (fileName.startsWith('.') || used.has(fileName)) {
      continue
    }
    const file = path.join(UPLOADS_DIR, fileName)
    const stat = await fs.stat(file)
    if (stat.isFile() && stat.mtimeMs < cutoff) {
      await fs.unlink(file)
      deleted++
    }
  }

  if (deleted > 0) {
    console.log(`cleanupUploads: deleted ${deleted} unused file(s)`)
  }
}

module.exports = cleanupUploads
