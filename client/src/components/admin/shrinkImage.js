// Makes a photo smaller before it is uploaded, so menus open fast on slow phones.

const SMALL_ENOUGH = 200 * 1024 // 200 KB: not worth changing
const QUALITY = 0.82

// GIFs may move, so they stay as they are
const CAN_SHRINK = ['image/jpeg', 'image/png', 'image/webp']
const EXTENSIONS = { 'image/webp': '.webp', 'image/jpeg': '.jpg', 'image/png': '.png' }

// The size that fits in a square of maxSide, with the same shape. Never bigger than before.
export function fitInside(width, height, maxSide) {
  const scale = Math.min(1, maxSide / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

function toBlob(canvas, type) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY))
}

// Gives a smaller copy of the image, or the same file when it can't be made smaller.
// maxSide: the longest side, in pixels
export async function shrinkImage(file, maxSide) {
  if (!CAN_SHRINK.includes(file.type) || file.size <= SMALL_ENOUGH) return file

  try {
    const image = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    Object.assign(canvas, fitInside(image.width, image.height, maxSide))
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
    image.close()

    // WebP is the smallest. A browser that can't make it gives a PNG instead, which is too
    // big for a photo, so photos then stay JPEG. (PNGs can be see-through and JPEGs can't.)
    let blob = await toBlob(canvas, 'image/webp')
    if (blob?.type !== 'image/webp' && file.type === 'image/jpeg') blob = await toBlob(canvas, 'image/jpeg')
    if (!blob || blob.size >= file.size) return file

    const name = file.name.replace(/\.[^.]*$/, '') + EXTENSIONS[blob.type]
    return new File([blob], name, { type: blob.type })
  } catch {
    return file // not readable here: the server decides
  }
}
