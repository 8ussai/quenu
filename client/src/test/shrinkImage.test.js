import { expect, test } from 'vitest'
import { fitInside, shrinkImage } from '../components/admin/shrinkImage.js'

test('fitInside keeps the shape and never makes an image bigger', () => {
  expect(fitInside(4000, 3000, 1200)).toEqual({ width: 1200, height: 900 })
  expect(fitInside(3000, 4000, 1200)).toEqual({ width: 900, height: 1200 })
  expect(fitInside(800, 600, 1200)).toEqual({ width: 800, height: 600 })
  expect(fitInside(9000, 1, 1200)).toEqual({ width: 1200, height: 1 })
})

test('small files, GIFs and unreadable files stay the same', async () => {
  const small = new File(['x'], 'a.png', { type: 'image/png' })
  const gif = new File([new Uint8Array(300 * 1024)], 'a.gif', { type: 'image/gif' })
  const broken = new File([new Uint8Array(300 * 1024)], 'a.jpg', { type: 'image/jpeg' })
  expect(await shrinkImage(small, 1200)).toBe(small)
  expect(await shrinkImage(gif, 1200)).toBe(gif)
  expect(await shrinkImage(broken, 1200)).toBe(broken)
})
