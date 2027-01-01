import { displayProductImageUrl } from '@/lib/product-image-url'
import Link from 'next/link'
import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { checkoutCookieName, getOwnedCheckout, isPayPalOrderId } from '@/lib/paypal-checkout'
import { prisma } from '@/lib/prisma'
import { BrandMark } from '@/components/BrandMark'
import { ShopProducts } from '@/components/ShopProducts'
import { CartSummary } from '@/components/cart/CartSummary'
import { ProductReviews, type ReviewEligibility } from '@/components/ProductReviews'
import { getReviewUser } from '@/lib/reviews'
import { reviewStructuredData } from '@/lib/review-data'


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
  const membership = products?.find(product =>
    /lifetime membership/i.test(product.description ?? '') && /membership/i.test(product.name)
  )

  const user = await getReviewUser((await cookies()).get('auth-token')?.value)
  const productIds = products?.map(product => product.id) ?? []
  const [published, purchased, submitted] = productIds.length ? await Promise.all([
    prisma.productReview.findMany({
      where: { productId: { in: productIds }, status: 'PUBLISHED' },
      select: { productId: true, authorName: true, rating: true, body: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
    user?.isVerified ? prisma.payPalCheckoutItem.findMany({
      where: { productId: { in: productIds }, order: { userId: user.id, capturedAt: { not: null } } },
      select: { productId: true }, distinct: ['productId'],
    }) : [],
    user?.isVerified ? prisma.productReview.findMany({
      where: { userId: user.id, productId: { in: productIds } },
      select: { productId: true },
    }) : [],
  ]) : [[], [], []]
  const reviewsFor = (id: string) => published.filter(review => review.productId === id)
  const eligibilityFor = (id: string): ReviewEligibility => {
    if (!user) return 'guest'
    if (!user.isVerified) return 'unverified'
    if (submitted.some(review => review.productId === id)) return 'submitted'
    return purchased.some(item => item.productId === id) ? 'eligible' : 'not-purchased'
  }

  const singleProduct = products?.length === 1 ? products[0] : null
  const image = displayProductImageUrl(singleProduct?.image_url)
  const productData = singleProduct && {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: singleProduct.name,
    description: singleProduct.description,
    image: image?.startsWith('/') ? 'https://themiracle.love' + image : image,
    ...(membership?.id === singleProduct.id ? { brand: { '@type': 'Brand', name: 'Natural Path' } } : {}),
    ...reviewStructuredData(reviewsFor(singleProduct.id)),
    offers: {
      '@type': 'Offer',
      url: 'https://themiracle.love/shop',
      price: singleProduct.price,
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
  }

  return (
    <div className="min-h-screen bg-[#f7f2e8]">
      {productData && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify(productData).replace(/</g, '\\u003c'),
        }} />
      )}
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6">
        <BrandMark compact href="/" />
        <Link href="/discover" className="rounded-full border border-[#18372c]/25 px-5 py-2.5 text-sm font-semibold text-[#18372c] hover:bg-[#e9eee5]">Discover</Link>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-12">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#a18857]">Natural Path collection</p>
          <h1 className="mt-3 font-serif text-5xl text-[#18372c]">Natural Path Wellness Shop</h1>
          <p className="mt-3 text-lg text-[#5d7168]">
            {membership ? 'Lifetime membership to themiracle.love' : 'Explore the Natural Path collection.'}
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
              {products.map(product => (
                <ProductReviews key={product.id} product={product} reviews={reviewsFor(product.id)}
                  eligibility={eligibilityFor(product.id)} name={user?.name ?? ''} />
              ))}
            </div>
            <div className="lg:col-span-1">
              <CartSummary />
            </div>
          </div>
        )}
        {membership && (
          <section className="mx-auto mt-10 max-w-3xl space-y-4 border-t border-[#18372c]/20 pt-8 text-[#18372c]">
            <h2 className="font-serif text-3xl">About lifetime membership</h2>
            <p>Natural Path is the holistic wellness collection at themiracle.love. Explore Mira Vale’s approach to botanical traditions, daily rituals and practical self-care on the <Link href="/" className="underline">Natural Path homepage</Link>.</p>
            <h3 className="font-semibold">How do I purchase a membership?</h3>
            <p>Select “Add to cart” on the membership card. Review the quantity and total in your cart, then use PayPal to complete your purchase. You can change the quantity or remove the membership before paying.</p>
            <h3 className="font-semibold">Is this a recurring payment?</h3>
            <p>The shop takes a single payment for lifetime membership. Checkout does not start a monthly subscription.</p>
          </section>
        )}
      </main>
    </div>
  )
}
