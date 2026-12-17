import path from 'node:path'

export const productImageDirectory = path.join(process.cwd(), 'public', 'uploads')
export const maxProductImageSize = 5 * 1024 * 1024

export const productImageTypes = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
} as const

export function productImageContentType(filename: string) {
  const match = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(jpg|jpeg|png|webp|gif)$/.exec(filename)
  return match ? productImageTypes[match[1] as keyof typeof productImageTypes] : undefined
}

export function detectProductImageExtension(buffer: Buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg'
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png'
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  if (['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))) return 'gif'
  return undefined
}
