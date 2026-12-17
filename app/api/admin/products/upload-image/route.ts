import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { AuthService } from '@/lib/auth'
import { detectProductImageExtension, maxProductImageSize, productImageDirectory } from '@/lib/product-image-files'

export async function POST(request: Request) {
  try {
    const token = (await cookies()).get('auth-token')?.value
    const session = token ? AuthService.verifyToken(token) : null
    if (!session?.id || !AuthService.isAdmin(await AuthService.getUserById(session.id))) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('image')
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 })
    }
    if (file.size > maxProductImageSize) {
      return NextResponse.json({ error: 'Image must be 5 MB or smaller.' }, { status: 413 })
    }

    const bytes = Buffer.from(await file.arrayBuffer())
    const extension = detectProductImageExtension(bytes)
    if (!extension) {
      return NextResponse.json({ error: 'Choose a JPG, PNG, WebP, or GIF image.' }, { status: 415 })
    }

    const filename = `${randomUUID()}.${extension}`
    await mkdir(productImageDirectory, { recursive: true })
    await writeFile(path.join(productImageDirectory, filename), bytes, { flag: 'wx' })
    return NextResponse.json({ imageUrl: `/api/product-images/${filename}` })
  } catch (error) {
    console.error('Failed to upload product image:', error)
    return NextResponse.json({ error: 'Failed to upload image.' }, { status: 500 })
  }
}
