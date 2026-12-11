const sameEmail = require("../utils/sameEmail");
const Business = require("../models/Business")

async function ownerAuth(req, res, next){
    let b
    try{
        b =  await Business.findOne({ slug: req.params.slug })
    } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Server error" })
    }   

    if(!b || !sameEmail(req.headers["x-owner-email"], b.owner.email)) {
        return res.status(401).json({message: "Unauthorized"})
    }

    if (b.expiresAt <= new Date()) {
      return res.status(403).json({ message: "Expired" })
    }

    req.business = b
    next()
}

module.exports = ownerAuth