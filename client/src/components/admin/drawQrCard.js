import QRCode from 'qrcode'

// The card is drawn at print size: 1200 × 1700 px
const WIDTH = 1200
const HEIGHT = 1700

const INK = '#121614'
const GREEN = '#0F5C45'
const SLATE = '#5C6662'
const FONT = '"Readex Pro", sans-serif'

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

// Draws an image inside a box, keeping its shape (like CSS object-fit: contain)
function drawContained(ctx, image, x, y, width, height) {
  const scale = Math.min(width / image.width, height / image.height)
  const w = image.width * scale
  const h = image.height * scale
  ctx.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h)
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
}

// Draws the QR card for a business onto the canvas.
// name: the business name in the language the card is made in
export async function drawQrCard(canvas, business, name, menuUrl, scanText) {
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')

  // wait for the font so the text is drawn in Readex Pro
  await document.fonts.load(`700 64px ${FONT}`)
  await document.fonts.load(`400 40px ${FONT}`)

  const [businessLogo, quenuLogo] = await Promise.all([
    loadImage(business.logo),
    loadImage('/logo/logo-en-light.svg'),
  ])

  // background
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // business logo and name
  drawContained(ctx, businessLogo, (WIDTH - 260) / 2, 90, 260, 260)

  ctx.textAlign = 'center'
  // right-to-left for Arabic names, left-to-right for English ones
  ctx.direction = /[\u0600-\u06FF]/.test(name) ? 'rtl' : 'ltr'
  ctx.fillStyle = INK
  ctx.font = `700 64px ${FONT}`
  ctx.fillText(name, WIDTH / 2, 440, WIDTH - 120) // narrows long names to fit

  ctx.fillStyle = SLATE
  ctx.font = `400 40px ${FONT}`
  ctx.direction = /[\u0600-\u06FF]/.test(scanText) ? 'rtl' : 'ltr'
  ctx.fillText(scanText, WIDTH / 2, 505)

  // QR code inside a green frame
  const qrSize = 680
  const qrX = (WIDTH - qrSize) / 2
  const qrY = 620
  const qrCanvas = document.createElement('canvas')
  await QRCode.toCanvas(qrCanvas, menuUrl, {
    width: qrSize,
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark: INK, light: '#FFFFFF' },
  })

  ctx.strokeStyle = GREEN
  ctx.lineWidth = 10
  roundedRect(ctx, qrX - 50, qrY - 50, qrSize + 100, qrSize + 100, 48)
  ctx.stroke()
  ctx.drawImage(qrCanvas, qrX, qrY)

  // menu address
  ctx.direction = 'ltr'
  ctx.fillStyle = SLATE
  ctx.font = `400 34px ${FONT}`
  ctx.fillText(menuUrl.replace(/^https?:\/\//, ''), WIDTH / 2, 1440)

  // quenu band at the bottom
  ctx.fillStyle = INK
  ctx.fillRect(0, HEIGHT - 190, WIDTH, 190)
  drawContained(ctx, quenuLogo, (WIDTH - 300) / 2, HEIGHT - 190 + 55, 300, 80)
}
