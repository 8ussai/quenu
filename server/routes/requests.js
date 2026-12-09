const express = require("express")
const Request = require("../models/Request")

const router = express.Router();

function text(value, max) {
  if (typeof value !== "string") {
    return null
  }
  value = value.trim()
  if (!value || value.length > max) {
    return null
  }
  return value
}

router.post("/", async (req, res) => {
  try {
    const body = req.body || {}

    const businessName = text(body.businessName, 100)
    const ownerName = text(body.ownerName, 100)
    const phone = text(body.phone, 30)
    const email = text(body.email, 100)
    const type = ["restaurant", "market"].includes(body.type) ? body.type : null
    const message = typeof body.message === "string" ? body.message.trim() : ""

    if (!businessName || !ownerName || !phone || !email || !type) {
      return res.status(400).json({
        message: "businessName, ownerName, phone, email and type are required",
      })
    }
    
    if (message.length > 1000) {
      return res.status(400).json({ message: "The message can be at most 1000 characters" })
    }

    const request = await Request.create({ businessName, ownerName, phone, email, type, message })
    res.status(201).json(request)
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid data" })
    }
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router