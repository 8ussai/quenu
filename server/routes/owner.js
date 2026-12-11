const ownerAuth = require("../middleware/ownerAuth")
const {validateMenu, getImages, deleteIfUnused} = require("../utils/menu")
const express = require("express")
const upload = require("../middleware/upload")

const router = express.Router({ mergeParams: true })

router.post("/login", ownerAuth, (req, res) => {
    res.status(200).json({ message: "Login successful" })
})

router.get('/menu', ownerAuth, (req, res) => {
  res.json({
    name: req.business.name, slug: req.business.slug, type: req.business.type,
    logo: req.business.logo, theme: req.business.theme, categories: req.business.categories,
    items: req.business.items, package: req.business.billing.package,
  })
})

router.put('/menu', ownerAuth, async (req, res) => {
    try {
        const error = validateMenu(req.body, req.business.billing.package)

        if (error) {
            return res.status(400).json({ message: error })
        }

        const oldImages = getImages(req.business)

        req.business.categories = req.body.categories
        req.business.items = req.body.items

        await req.business.save()

        const kept = new Set(getImages(req.business))
        for (const image of new Set(oldImages)) {
            if (!kept.has(image)) {
                await deleteIfUnused(image)
            }
        }

        res.json({ categories: req.business.categories, items: req.business.items })
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message })
        }

        console.error(err)
        res.status(500).json({ message: 'Server error' })
    }
})

router.post("/upload", ownerAuth, upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded or file type not allowed" })
        }
        return res.status(200).json({ message: "File uploaded successfully", path: "/uploads/" + req.file.filename })
    } catch (err) {
        console.error(err)
        res.status(500).json({ message: "Server error" })
    }
})

module.exports = router