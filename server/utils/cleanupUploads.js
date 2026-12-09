const fs = require("fs/promises")
const path = require("path")
const Business = require("../models/Business")

const UPLOADS_DIR = path.join(__dirname, "..", "uploads")
const MIN_AGE_MS = 24 * 60 * 60 * 1000 // 24 hours

async function cleanupUploads() {
    const businesses = await Business.find().select("logo categories.items.image items.image").lean()

    const used = new Set()
    const add = (p) => { if (p) used.add(path.basename(p)) }
    for (const b of businesses) {
        add(b.logo)
        for (const category of b.categories || []) {
            for (const item of category.items || []) {
                add(item.image)
            }
        }
        for (const item of b.items || []) {
            add(item.image)
        }
    }

    const files = await fs.readdir(UPLOADS_DIR)
    const cutoff = Date.now() - MIN_AGE_MS
    let deleted = 0

    for (const name of files) {
        if (name.startsWith(".") || used.has(name)) {
            continue
        }
        const file = path.join(UPLOADS_DIR, name)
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