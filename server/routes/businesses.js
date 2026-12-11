const express = require("express")
const Business = require("../models/Business")

const router = express.Router()

router.get("/", async (req, res) => {
  try {
    const filter = { expiresAt: { $gt: new Date() } }

    const { type } = req.query
    if (type === "restaurant" || type === "market") {
      filter.type = type;
    }

    const businesses = await Business.find(filter).select("name slug type logo expiresAt").sort({ createdAt: 1 })

    res.json(businesses);
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

router.get("/:slug", async (req, res) => {
  try {
    const business = await Business.findOne({ slug: req.params.slug }).select("-owner -billing -contract")

    if (!business) {
      return res.status(404).json({ message: "Not found" })
    }

    if (business.expiresAt <= new Date()) {
      return res.status(410).json({ message: "Expired" })
    }

    res.json(business)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router