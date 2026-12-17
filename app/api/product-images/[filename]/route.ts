import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { productImageContentType, productImageDirectory } from '@/lib/product-image-files'

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  const contentType = productImageContentType(filename)
  if (!contentType) return new Response(null, { status: 404 })

  try {
    const image = await readFile(path.join(productImageDirectory, filename))
    return new Response(new Uint8Array(image), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return new Response(null, { status: 404 })
    }
    throw error
  }
}
