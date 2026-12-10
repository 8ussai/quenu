const express = require("express")
const path = require("path")
const fs = require("fs")
const crypto = require("crypto")
const mongoose = require("mongoose")
const adminAuth = require("../middleware/adminAuth")
const upload = require("../middleware/upload")
const Business = require("../models/Business")
const Request = require("../models/Request")

const MAX_ITEMS = { small: 100, medium: 500, large: Infinity }

const RESERVED_SLUGS = ["home", "admin", "api", "uploads", "login", "assets", "static", "favicon.ico", "robots.txt"]
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function getImages(business) {
    const images = []
    if (business.logo) {
        images.push(business.logo)
    }
    for (const category of business.categories || []) {
        for (const item of category.items || []) {
            if (item.image) {
                images.push(item.image)
            }
        }
    }
    for (const item of business.items || []) {
        if (item.image) {
            images.push(item.image)
        }
    }
    return images
}

async function deleteIfUnused(p) {
    if (!p || !p.startsWith('/uploads/')) {
        return
    }

    const used = await Business.exists({
        $or: [{ logo: p }, { "categories.items.image": p }, { "items.image": p }],
    })
    if (used) {
        return
    }

    const file = path.join(__dirname, '..', 'uploads', path.basename(p))
    try {
        await fs.promises.unlink(file)
    } catch (err) {
        if (err.code !== "ENOENT") {
            throw err
        }
    }
}

function checkPassword(given) {
    const expected = process.env.ADMIN_PASSWORD
    if (!expected || typeof given !== "string") {
        return false
    }
    const a = Buffer.from(given)
    const b = Buffer.from(expected)
    return a.length === b.length && crypto.timingSafeEqual(a, b)
}

function validId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ message: "Not found" })
    }
    next()
}

function isValidPrice(value) {
    if (value === undefined) {
        return true
    }
    const price = Number(value)
    return Number.isFinite(price) && price >= 0
}

function validateBusiness(body) {
    if (!body || typeof body !== "object") {
        return "Invalid body"
    }

    const billing = body.billing
    if (!billing || typeof billing !== "object" ||
        !Object.prototype.hasOwnProperty.call(MAX_ITEMS, billing.package)) {
        return "billing.package must be small, medium or large"
    }
    if (billing.photosAndPrices !== undefined && typeof billing.photosAndPrices !== "boolean") {
        return "billing.photosAndPrices must be true or false"
    }

    const slug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : ""
    if (slug.length < 2 || slug.length > 50 || !SLUG_RE.test(slug)) {
        return "Slug must be 2-50 characters: lowercase letters, numbers and dashes"
    }
    if (RESERVED_SLUGS.includes(slug)) {
        return "This slug is reserved"
    }
    body.slug = slug

    const categories = body.categories === undefined ? [] : body.categories
    const items = body.items === undefined ? [] : body.items
    if (!Array.isArray(categories) || !Array.isArray(items)) {
        return "categories and items must be arrays"
    }
    for (const category of categories) {
        if (!category || typeof category !== "object") {
            return "Invalid category"
        }
        if (category.items === undefined) {
            category.items = []
        }
        if (!Array.isArray(category.items)) {
            return "Category items must be an array"
        }
    }
    body.categories = categories
    body.items = items

    if (categories.length > 0 && items.length > 0) {
        return "Items must be inside a category when the menu has categories"
    }

    const allItems = categories.flatMap((category) => category.items).concat(items)
    for (const item of allItems) {
        if (!item || typeof item !== "object") {
            return "Invalid item"
        }
        if (!isValidPrice(item.price)) {
            return "Price must be a number of 0 or more"
        }
    }

    if (allItems.length > MAX_ITEMS[billing.package]) {
        return "Too many items for this package"
    }

    return null
}

function serverError(res, err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
}

const router = express.Router()

router.post("/login", (req, res) => {
    if (checkPassword(req.headers["x-admin-password"])) {
        res.status(200).json({ message: "Login successful" })
    } else {
        res.status(401).json({ message: "Invalid credentials" })
    }
})

router.post("/upload", adminAuth, upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded or file type not allowed" })
        }
        return res.status(200).json({ message: "File uploaded successfully", path: "/uploads/" + req.file.filename })
    } catch (err) {
        serverError(res, err)
    }
})

router.get("/requests", adminAuth, async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1)
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20))

        const [items, total] = await Promise.all([
            Request.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
            Request.countDocuments(),
        ])

        res.status(200).json({ items, total, page, pages: Math.ceil(total / limit) })
    } catch (err) {
        serverError(res, err)
    }
})

router.patch("/requests/:id", adminAuth, validId, async (req, res) => {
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
        serverError(res, err)
    }
})

router.delete("/requests/:id", adminAuth, validId, async (req, res) => {
    try {
        const request = await Request.findByIdAndDelete(req.params.id)
        if (!request) {
            return res.status(404).json({ message: "Request not found" })
        }
        res.status(200).json({ message: "Request deleted successfully" })
    } catch (err) {
        serverError(res, err)
    }
})

router.delete("/businesses/:id", adminAuth, validId, async (req, res) => {
    try {
        const business = await Business.findByIdAndDelete(req.params.id)
        if (!business) {
            return res.status(404).json({ message: "Business not found" })
        }
        for (const image of new Set(getImages(business))) {
            await deleteIfUnused(image)
        }
        res.status(200).json({ message: "Business deleted successfully" })
    } catch (err) {
        serverError(res, err)
    }
})

router.get("/businesses", adminAuth, async (req, res) => {
    try {
        const sortedBusinesses = await Business.find().sort({ createdAt: -1 })
        res.status(200).json(sortedBusinesses)
    } catch (err) {
        serverError(res, err)
    }
})

router.post("/businesses", adminAuth, async (req, res) => {
    try {
        const error = validateBusiness(req.body)
        if (error) {
            return res.status(400).json({ message: error })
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
        serverError(res, err)
    }
})

router.put("/businesses/:id", adminAuth, validId, async (req, res) => {
    try {
        const error = validateBusiness(req.body)
        if (error) {
            return res.status(400).json({ message: error })
        }

        const old = await Business.findById(req.params.id)
        if (!old) {
            return res.status(404).json({ message: "Business not found" })
        }

        const updated = await Business.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })
        if (!updated) {
            return res.status(404).json({ message: "Business not found" })
        }

        const keptImages = getImages(updated)
        const removedImages = getImages(old).filter((image) => !keptImages.includes(image))
        for (const image of new Set(removedImages)) {
            await deleteIfUnused(image)
        }

        res.status(200).json(updated)
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "Slug already exists" })
        }
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message })
        }
        serverError(res, err)
    }
})

module.exports = router