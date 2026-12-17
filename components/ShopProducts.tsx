'use client'

import Image from 'next/image'
import { displayProductImageUrl } from '@/lib/product-image-url'
import { useCartStore, PayPalProduct } from './cart/useCartStore'

interface ShopProductsProps {
  products: PayPalProduct[]
}

export function ShopProducts({ products }: ShopProductsProps) {
  const addToCart = useCartStore((state) => state.addToCart)
  const fallbackImageSrc = '/themiracle.png'

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <div
          key={product.id}
          className="flex min-w-0 flex-col rounded-[1.5rem] border border-[#18372c]/10 bg-[#fffdf8] p-5 shadow-[0_18px_50px_-38px_rgba(24,55,44,0.5)] transition hover:-translate-y-1 hover:shadow-[0_22px_55px_-32px_rgba(24,55,44,0.45)]"
        >
          <div className="mb-4 overflow-hidden rounded-lg border border-gray-100 bg-gray-50 dark:border-zinc-800 dark:bg-zinc-950">
            <Image
              src={displayProductImageUrl(product.image_url) ?? fallbackImageSrc}
              unoptimized={Boolean(product.image_url)}
              alt={product.name || 'Product image'}
              width={640}
              height={360}
              className="h-48 w-full object-cover"
            />
          </div>

          <h3 className="break-words font-sans text-xl font-bold leading-snug text-[#18372c]">
            {product.name || 'Untitled product'}
          </h3>
          {product.description && (
            <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-[#435b50]">
              {product.description}
            </p>
          )}

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-6">
            <span className="text-lg font-semibold text-[#18372c]">
              ${(product.price ?? 10).toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() =>
                addToCart({
                  id: product.id,
                  name: product.name || 'Untitled product',
                  description: product.description,
                  category: product.category as 'DIGITAL_GOODS' | 'PHYSICAL_GOODS' | undefined,
                  type: product.type,
                  image_url: product.image_url,
                  price: product.price ?? 10,
                })
              }
              className="inline-flex items-center justify-center rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              Add to cart
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
