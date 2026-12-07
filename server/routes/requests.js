const express = require("express")
const Request = require("../models/Request")

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { businessName, ownerName, phone } = req.body

    if (!businessName || !ownerName || !phone) {
      return res.status(400).json({ message: "businessName, ownerName and phone are required" })
    }

    const request = await Request.create(req.body)
    res.status(201).json(request)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
})

module.exports = router