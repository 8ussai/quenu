const express = require("express")
const mongoose = require("mongoose")
const adminAuth = require("../middleware/adminAuth")
const upload = require("../middleware/upload")
const Business = require("../models/Business")
const Request = require("../models/Request")
const { MAX_ITEMS, getImages, deleteIfUnused, validateMenu } = require("../utils/menu")

const RESERVED_SLUGS = ["home", "admin", "api", "uploads", "login", "assets", "static", "favicon.ico", "robots.txt"]
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validId(req, res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({ message: "Not found" })
    }
    next()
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

    return validateMenu(body, billing.package)
}

function serverError(res, err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
}

const router = express.Router()

router.post("/login", adminAuth, (req, res) => {
    res.status(200).json({ message: "Login successful" })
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