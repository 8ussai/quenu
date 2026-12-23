require('dotenv').config()

const express = require('express')
const helmet = require('helmet')
const compression = require('compression')
const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')
const rateLimit = require('express-rate-limit')
const cleanupUploads = require('./utils/cleanupUploads')
const { errorHandler } = require('./middleware/errorHandler')
const { UPLOADS_DIR } = require('./utils/menu')
const { notFound } = require('./utils/httpError')
const { DAY_MS, HOUR_MS, MINUTE_MS } = require('./constants')

const PORT = process.env.PORT
const CLIENT_DIR = path.join(__dirname, '..', 'client', 'dist')
const ONE_YEAR_CACHE = { maxAge: '365d', immutable: true }

function limiter({ windowMs, limit, message, onlyFailedLogins = false }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 'RATE_LIMITED', message },
    // count only wrong emails, so a logged-in user is never locked out
    ...(onlyFailedLogins && {
      skipSuccessfulRequests: true,
      requestWasSuccessful: (req, res) => res.statusCode !== 401,
    }),
  })
}

function loginLimiter() {
  return limiter({
    windowMs: 15 * MINUTE_MS,
    limit: 10,
    message: 'Too many wrong attempts, try again later',
    onlyFailedLogins: true,
  })
}

const joinFormLimiter = limiter({ windowMs: HOUR_MS, limit: 5, message: 'Too many requests, try again later' })

const app = express()

if (process.env.TRUST_PROXY) {
  app.set('trust proxy', Number(process.env.TRUST_PROXY))
}

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      upgradeInsecureRequests: null,
    },
  },
}))
app.use(compression())
app.use(express.json({ limit: '2mb' }))

fs.mkdirSync(UPLOADS_DIR, { recursive: true })
app.use('/uploads', express.static(UPLOADS_DIR, ONE_YEAR_CACHE))

app.use('/api/businesses', require('./routes/businesses'))
app.use('/api/requests', joinFormLimiter, require('./routes/requests'))
app.use('/api/admin', loginLimiter(), require('./routes/admin'))
app.use('/api/owner/:slug', loginLimiter(), require('./routes/owner'))

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.use('/api', () => {
  throw notFound()
})

// The built React app, when there is one (npm run build in client/)
if (fs.existsSync(CLIENT_DIR)) {
  app.use('/assets', express.static(path.join(CLIENT_DIR, 'assets'), ONE_YEAR_CACHE))
  app.use(express.static(CLIENT_DIR, { index: false }))
  app.get('/{*page}', (req, res) => {
    res.set('Cache-Control', 'no-cache')
    res.sendFile(path.join(CLIENT_DIR, 'index.html'))
  })
}

app.use(errorHandler)

function runCleanup() {
  cleanupUploads().catch((err) => console.error('cleanupUploads failed:', err))
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
    runCleanup()
    setInterval(runCleanup, DAY_MS)
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err)
    process.exit(1)
  })
