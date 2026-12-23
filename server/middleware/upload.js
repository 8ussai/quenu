const crypto = require('crypto')
const path = require('path')
const multer = require('multer')
const { MAX_UPLOAD_BYTES } = require('../constants')
const { UPLOADS_DIR } = require('../utils/menu')
const { badRequest } = require('../utils/httpError')

const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif']

function extensionOf(file) {
  return path.extname(file.originalname).toLowerCase()
}

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${crypto.randomInt(1e9)}${extensionOf(file)}`)
  },
})

// Files that aren't images are skipped, so req.file stays empty
function fileFilter(req, file, cb) {
  const isImage = ALLOWED_EXTENSIONS.includes(extensionOf(file)) && file.mimetype.startsWith('image/')
  cb(null, isImage)
}

const upload = multer({ storage, fileFilter, limits: { fileSize: MAX_UPLOAD_BYTES } })

// Route handler that answers with the saved image's path, like "/uploads/123-logo.png"
function sendUploadedPath(req, res) {
  if (!req.file) {
    throw badRequest('NO_FILE', 'No file uploaded or file type not allowed')
  }
  res.json({ message: 'File uploaded successfully', path: `/uploads/${req.file.filename}` })
}

// Saves the "image" field of a form upload, then sends its path
const uploadImage = [upload.single('image'), sendUploadedPath]

module.exports = { uploadImage }
