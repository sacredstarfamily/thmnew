'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

export function ProductImageInput({ currentImage, disabled }: { currentImage?: string; disabled: boolean }) {
  const [preview, setPreview] = useState<string>()
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const image = preview || currentImage
  return (
    <label className="block text-sm font-medium">
      Product image
      {image && (
        <Image src={image} alt="Product image preview" width={640} height={360}
          className="mt-2 h-40 w-full rounded border object-cover" unoptimized />
      )}
      <input
        name="productImage"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        disabled={disabled}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.setCustomValidity(file && file.size > 5 * 1024 * 1024
            ? 'Image must be 5 MB or smaller.' : '')
          setPreview(file ? URL.createObjectURL(file) : undefined)
        }}
        className="mt-2 w-full rounded border px-3 py-2 text-sm"
      />
      <span className="mt-1 block text-xs text-zinc-500">JPG, PNG, WebP, or GIF, up to 5 MB.</span>
    </label>
  )
}

export async function uploadProductImage(form: HTMLFormElement) {
  const file = new FormData(form).get('productImage')
  if (!(file instanceof File) || !file.size) return undefined

  const body = new FormData()
  body.set('image', file)
  const response = await fetch('/api/admin/products/upload-image', { method: 'POST', body })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.imageUrl) {
    throw new Error(result?.error || 'Failed to upload image.')
  }
  return result.imageUrl as string
}
