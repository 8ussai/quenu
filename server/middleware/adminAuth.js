function adminAuth(req, res, next) {
  if (req.headers["x-admin-password"] === process.env.ADMIN_PASSWORD) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized' });
  }
}

module.exports = adminAuth;