const path = require("path")
const multer = require("multer")

const ALLOWED = [".png", ".jpg", ".jpeg", ".webp", ".gif"]

const storage = multer.diskStorage({
  destination: path.join(__dirname, "../uploads"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + ext)
  },
})

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase()
  if (ALLOWED.includes(ext) && file.mimetype.startsWith("image/")) {
    cb(null, true)
  } else {
    cb(null, false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
})

module.exports = upload