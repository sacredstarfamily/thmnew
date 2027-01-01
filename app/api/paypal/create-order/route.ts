import { randomBytes } from 'node:crypto'
import { Prisma } from '@prisma/client'
import { NextRequest, NextResponse } from 'next/server'
import { PayPalInterface, type PayPalOrderRequest } from '@/app/actions/paypalActions'
import { prisma } from '@/lib/prisma'
import { getReviewUser } from '@/lib/reviews'
import { checkoutCookieName, checkoutLifetimeSeconds, hashCheckoutToken, isPayPalOrderId } from '@/lib/paypal-checkout'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const items = body?.items
  if (!Array.isArray(items) || items.length < 1 || items.length > 100) {
    return NextResponse.json({ error: 'Invalid cart items' }, { status: 400 })
  }

  const quantities = new Map<string, number>()
  for (const item of items) {
    if (typeof item?.productId !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(item.productId)
        || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 100) {
      return NextResponse.json({ error: 'Invalid cart item' }, { status: 400 })
    }

    const quantity = (quantities.get(item.productId) ?? 0) + item.quantity
    if (quantity > 100) {
      return NextResponse.json({ error: 'Quantity exceeds checkout limit' }, { status: 400 })
    }
    quantities.set(item.productId, quantity)
  }

  try {
    const user = await getReviewUser(req.cookies.get('auth-token')?.value)
    const products = await prisma.product.findMany({
      where: { id: { in: [...quantities.keys()] } },
      select: { id: true, name: true, price: true, quantity: true },
    })
    if (products.length !== quantities.size) {
      return NextResponse.json({ error: 'A product is no longer available' }, { status: 409 })
    }

    const currency = 'USD'
    const orderItems: NonNullable<PayPalOrderRequest['purchase_units'][number]['items']> = []
    let total = new Prisma.Decimal(0)
    for (const product of products) {
      const quantity = quantities.get(product.id) ?? 0
      if (product.quantity < quantity || product.price.isNegative()) {
        return NextResponse.json({ error: 'A product is no longer available in that quantity' }, { status: 409 })
      }
      total = total.plus(product.price.times(quantity))
      orderItems.push({
        name: product.name,
        quantity: String(quantity),
        category: 'DIGITAL_GOODS',
        unit_amount: { currency_code: currency, value: product.price.toFixed(2) },
      })
    }
    if (total.lte(0) || total.gt('9999999999.99')) {
      return NextResponse.json({ error: 'Invalid order total' }, { status: 400 })
    }

    const amount = { currency_code: currency, value: total.toFixed(2) }
    const shopUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/shop`
    const order = await new PayPalInterface().createOrder({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: { ...amount, breakdown: { item_total: amount } },
        items: orderItems,
      }],
      application_context: {
        brand_name: 'Natural Path Holistic Healthcare',
        user_action: 'PAY_NOW',
        return_url: shopUrl,
        cancel_url: shopUrl,
      },
    }) as { id?: unknown } | null
    if (!isPayPalOrderId(order?.id)) throw new Error('Invalid PayPal order response')

    const token = randomBytes(32).toString('hex')
    await prisma.payPalCheckoutOrder.create({
      data: {
        id: order.id,
        ownerTokenHash: hashCheckoutToken(token),
        total,
        currency,
        userId: user?.isVerified ? user.id : null,
        items: { create: products.map(product => ({
          productId: product.id,
          quantity: quantities.get(product.id)!,
        })) },
      },
    })

    const response = NextResponse.json({ id: order.id })
    response.cookies.set(checkoutCookieName(order.id), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: checkoutLifetimeSeconds,
    })
    return response
  } catch (error) {
    console.error('Create checkout order failed:', error)
    const message = error instanceof Error ? error.message : 'Unknown checkout error'
    return NextResponse.json(
      { error: process.env.NODE_ENV === 'development' ? message : 'Failed to create order' },
      { status: 500 },
    )
  }
}
