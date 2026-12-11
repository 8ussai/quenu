const sameEmail = require("../utils/sameEmail");

function adminAuth(req, res, next) {
  if (sameEmail(req.headers["x-admin-email"], process.env.ADMIN_EMAIL)) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized' });
  }
}

module.exports = adminAuth;