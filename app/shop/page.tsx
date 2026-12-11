import { cookies } from 'next/headers'
import { checkoutCookieName, getOwnedCheckout, isPayPalOrderId } from '@/lib/paypal-checkout'
import { prisma } from '@/lib/prisma'
import { ShopProducts } from '@/components/ShopProducts'
import { CartSummary } from '@/components/cart/CartSummary'

type ShopCatalogProduct = {
  id: string
  name: string
  description?: string
  type?: string
  category?: 'DIGITAL_GOODS' | 'PHYSICAL_GOODS'
  image_url?: string
  create_time?: string | number | Date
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
      create_time: product.createdAt,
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

  if (!products) {
    return (
      <div className="min-h-screen bg-[#f7f2e8]">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#a18857]">Natural Path collection</p>
            <h1 className="mt-3 font-serif text-5xl text-[#18372c]">The Shop</h1>
            <p className="mt-3 text-lg text-[#5d7168]">
              Everyday essentials, chosen with intention.
            </p>
          </div>

          {showSuccess && <SuccessMessage />}

          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            Unable to load products right now. Please try again later.
          </div>
        </div>
      </div>
    )
  }

  const availableItems = products

  return (
    <div className="min-h-screen bg-[#f7f2e8]">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#a18857]">Natural Path collection</p>
          <h1 className="mt-3 font-serif text-5xl text-[#18372c]">The Shop</h1>
          <p className="mt-3 text-lg text-[#5d7168]">
            Everyday essentials, chosen with intention.
          </p>
        </div>

        {showSuccess && <SuccessMessage />}

        {availableItems.length === 0 && (
          <div className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600 shadow-sm">
            No products are available at the moment.
          </div>
        )}

        {availableItems.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-4">
            <div className="lg:col-span-3">
              <ShopProducts products={availableItems} />
            </div>
            <div className="lg:col-span-1">
              <CartSummary />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
