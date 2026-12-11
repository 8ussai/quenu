const path = require("path")
const fs = require("fs")
const Business = require("../models/Business")

const MAX_ITEMS = { small: 100, medium: 500, large: Infinity }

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

function isValidPrice(value) {
    if (value === undefined) {
        return true
    }
    const price = Number(value)
    return Number.isFinite(price) && price >= 0
}

function validateMenu(body, packageName) {
    if (!body || typeof body !== "object") {
        return "Invalid body"
    }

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

    if (allItems.length > MAX_ITEMS[packageName]) {
        return "Too many items for this package"
    }

    return null
}

module.exports = { MAX_ITEMS, getImages, deleteIfUnused, validateMenu }