const express = require("express")
const path = require("path")
const fs = require("fs")
const adminAuth = require("../middleware/adminAuth")
const upload = require("../middleware/upload")
const Business = require("../models/Business")
const Request = require("../models/Request")

const MAX_ITEMS = { small: 100, medium: 500, large: Infinity }

function getImages(business) {
    const images = []
    if (business.logo) images.push(business.logo)
    for (const category of business.categories) {
        for (const item of category.items) {
            if (item.image) images.push(item.image)
        }
    }
    for (const item of business.items || []) {
        if (item.image) {
            images.push(item.image)
        }
    }
    return images
}

function deleteImage(webPath) {
    const filePath = path.join(__dirname, "..", webPath)
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
    }
}

const router = express.Router()

router.post("/login", (req, res) => {
    if (req.headers["x-admin-password"] === process.env.ADMIN_PASSWORD) {
        res.status(200).json({ message: "Login successful" })
    } else {
        res.status(401).json({ message: "Invalid credentials" })
    }
})

router.post("/upload", adminAuth, upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" })
        }
        return res.status(200).json({ message: "File uploaded successfully", path: "/uploads/" + req.file.filename })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.get("/requests", adminAuth, async (req, res) => {
    try {
        var sortedRequests = await Request.find().sort({ createdAt: -1 })
        res.status(200).json(sortedRequests)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.patch("/requests/:id", adminAuth, async (req, res) => {
    try {
        const request = await Request.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })
        if (!request) {
            return res.status(404).json({ message: "Request not found" })
        }
        res.status(200).json(request)
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message })
        }
        res.status(500).json({ message: err.message })
    }
})

router.delete("/requests/:id", adminAuth, async (req, res) => {
    try {
        const request = await Request.findByIdAndDelete(req.params.id)
        if (!request) {
            return res.status(404).json({ message: "Request not found" })
        }
        res.status(200).json({ message: "Request deleted successfully" })
    }
    catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.delete("/businesses/:id", adminAuth, async (req, res) => {
    try {
        const business = await Business.findByIdAndDelete(req.params.id)
        if (!business) {
            return res.status(404).json({ message: "Business not found" })
        }
        getImages(business).forEach((image) => deleteImage(image))
        res.status(200).json({ message: "Business deleted successfully" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.get("/businesses", adminAuth, async (req, res) => {
    try {
        var sortedBusinesses = await Business.find().sort({ createdAt: -1 })
        res.status(200).json(sortedBusinesses)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

router.post("/businesses", adminAuth, async (req, res) => {
    try {
        const categories = req.body.categories || []
        const items = req.body.items || []

        if (categories.length > 0 && items.length > 0) {
            return res.status(400).json({ message: "Items must be inside a category when the menu has categories" })
        }

        const itemCount = categories.reduce((count, category) => count + category.items.length, 0) + items.length
        if (itemCount > MAX_ITEMS[req.body.billing.package]) {
            return res.status(400).json({ message: "Too many items for this package"})
        }

        const { slug } = req.body

        if (["home", "admin"].includes(slug)) {
            return res.status(400).json({ message: "This slug is reserved" })
        }

        const business = await Business.create(req.body)
        res.status(201).json(business)
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "Slug already exists" })
        }
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message })
        }
        res.status(500).json({ message: err.message })
    }
})

router.put("/businesses/:id", adminAuth, async (req, res) => {
    try {
        const categories = req.body.categories || []
        const items = req.body.items || []
        
        req.body.categories = categories
        req.body.items = items

        if (categories.length > 0 && items.length > 0) {
            return res.status(400).json({ message: "Items must be inside a category when the menu has categories" })
        }

        const itemCount = categories.reduce((count, category) => count + category.items.length, 0) + items.length
        if (itemCount > MAX_ITEMS[req.body.billing.package]) {
            return res.status(400).json({ message: "Too many items for this package"})
        }
        
        const { slug } = req.body

        if (["home", "admin"].includes(slug)) {
            return res.status(400).json({ message: "This slug is reserved" })
        }

        const old = await Business.findById(req.params.id)
        if (!old) {
            return res.status(404).json({ message: "Business not found" })
        }

        const updated = await Business.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })

        const keptImages = getImages(updated)
        getImages(old).filter((image) => !keptImages.includes(image)).forEach((image) => deleteImage(image))

        res.status(200).json(updated)
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "Slug already exists" })
        }
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message })
        }
        res.status(500).json({ message: err.message })
    }
})

module.exports = router