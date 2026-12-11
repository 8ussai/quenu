const crypto = require("crypto")

function sameEmail(given,expected){
    if (typeof given !== "string" || typeof expected !== "string" || !expected) {
        return false
    }

    given = given.trim().toLowerCase()
    expected = expected.trim().toLowerCase()
    
    const a = Buffer.from(given)
    const b = Buffer.from(expected)

    if (a.length !== b.length) {
        return false
    }

    return crypto.timingSafeEqual(a, b)
}

module.exports = sameEmail