import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { checkoutCookieName, getOwnedCheckout, isPayPalOrderId } from '@/lib/paypal-checkout'
import { prisma } from '@/lib/prisma'
import { BrandMark } from '@/components/BrandMark'
import { ShopProducts } from '@/components/ShopProducts'
import { CartSummary } from '@/components/cart/CartSummary'


const title = 'Natural Path Wellness Shop & Membership | themiracle.love'
const description = 'Browse the Natural Path wellness collection, explore themiracle.love membership and see current prices and availability.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/shop' },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: '/shop', siteName: 'themiracle.love', type: 'website' },
}

type ShopCatalogProduct = {
  id: string
  name: string
  description?: string
  type?: string
  category?: 'DIGITAL_GOODS' | 'PHYSICAL_GOODS'
  image_url?: string
  price?: number
}

async function getCatalog(): Promise<ShopCatalogProduct[] | null> {
  try {
    const products = await prisma.product.findMany({
      where: {
        quantity: {
          gt: 0,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description ?? undefined,
      type: 'Item',
      category: 'DIGITAL_GOODS',
      image_url: product.imageUrl ?? undefined,
      price: product.price.toNumber(),
    }))
  } catch (error) {
    console.error('Failed to load products for shop:', error)
    return null
  }
}

function SuccessMessage() {
  return (
    <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
      <p className="font-semibold">Order placed successfully!</p>
      <p className="text-sm">Thank you for your purchase. Your order is being processed.</p>
    </div>
  )
}

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const orderId = params.order
  const order = isPayPalOrderId(orderId)
    ? await getOwnedCheckout(orderId, (await cookies()).get(checkoutCookieName(orderId))?.value)
        .catch(() => null)
    : null
  const showSuccess = !!order?.capturedAt
  const products = await getCatalog()

  return (
    <div className="min-h-screen bg-[#f7f2e8]">
      <header className="mx-auto max-w-6xl px-4 py-6">
        <BrandMark compact href="/" />
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-12">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#a18857]">Natural Path collection</p>
          <h1 className="mt-3 font-serif text-5xl text-[#18372c]">The Shop</h1>
          <p className="mt-3 text-lg text-[#5d7168]">
            Everyday essentials, chosen with intention.
          </p>
        </div>

        {showSuccess && <SuccessMessage />}

        {!products && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            Unable to load products right now. Please try again later.
          </div>
        )}

        {products?.length === 0 && (
          <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600 shadow-sm">
            No products are available at the moment.
          </div>
        )}

        {products && products.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-4">
            <div className="lg:col-span-3">
              <ShopProducts products={products} />
            </div>
            <div className="lg:col-span-1">
              <CartSummary />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
