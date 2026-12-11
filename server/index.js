require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const rateLimit = require("express-rate-limit");
const cleanupUploads = require('./utils/cleanupUploads');

const app = express();

const PORT = process.env.PORT;
const DAY = 24 * 60 * 60 * 1000;

if (process.env.TRUST_PROXY) {
  app.set('trust proxy', Number(process.env.TRUST_PROXY));
}

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many wrong attempts, try again later" },
});

const requestsLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, try again later" },
});

const ownerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many wrong attempts, try again later" },
});

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      upgradeInsecureRequests: null,
    },
  },
}));

app.use(compression());
app.use(express.json({ limit: '2mb' }));

const uploadsDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

app.use('/uploads', express.static(uploadsDir, { maxAge: '365d', immutable: true }));
app.use("/api/businesses", require("./routes/businesses"));
app.use("/api/requests", requestsLimiter, require("./routes/requests"));
app.use("/api/admin", adminLimiter, require("./routes/admin"));
app.use("/api/owner/:slug", ownerLimiter, require("./routes/owner"))

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Not found' });
});

const clientDir = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDir)) {
  app.use('/assets', express.static(path.join(clientDir, 'assets'), { maxAge: '365d', immutable: true }));
  app.use(express.static(clientDir, { index: false }));
  app.get('/{*page}', (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(clientDir, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON' });
  }
  if (err.type === 'entity.too.large' || err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'Request too large' });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

function runCleanup() {
  cleanupUploads().catch((err) => console.error('cleanupUploads failed:', err));
}

mongoose.connect(process.env.MONGO_URI).then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    
    runCleanup();
    setInterval(runCleanup, DAY);
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });