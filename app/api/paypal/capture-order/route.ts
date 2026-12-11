import { NextRequest, NextResponse } from 'next/server'
import { PayPalInterface } from '@/app/actions/paypalActions'
import { prisma } from '@/lib/prisma'
import { checkoutCookieName, getOwnedCheckout, isPayPalOrderId, matchesCompletedCapture } from '@/lib/paypal-checkout'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const orderId = body?.orderID
  if (!isPayPalOrderId(orderId)) {
    return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 })
  }

  try {
    const order = await getOwnedCheckout(orderId, req.cookies.get(checkoutCookieName(orderId))?.value)
    if (!order) return NextResponse.json({ error: 'Checkout order not found' }, { status: 404 })
    if (order.capturedAt) return NextResponse.json({ id: orderId })

    const paypal = new PayPalInterface()
    let result: unknown
    try {
      result = await paypal.captureOrder(orderId)
    } catch {
      // The previous capture may have succeeded before its response was lost.
      result = await paypal.getOrder(orderId)
    }

    if (!matchesCompletedCapture(result, order)) {
      return NextResponse.json({ error: 'Payment has not been confirmed' }, { status: 409 })
    }

    await prisma.payPalCheckoutOrder.updateMany({
      where: { id: orderId, capturedAt: null },
      data: { capturedAt: new Date() },
    })
    return NextResponse.json({ id: orderId })
  } catch (error) {
    console.error('Confirm checkout payment failed:', error)
    return NextResponse.json({ error: 'Unable to confirm payment' }, { status: 502 })
  }
}
