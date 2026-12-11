import { createHash } from 'node:crypto'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

export const checkoutLifetimeSeconds = 3 * 60 * 60

export function isPayPalOrderId(id: unknown): id is string {
  return typeof id === 'string' && /^[A-Z0-9]{1,36}$/.test(id)
}

export function checkoutCookieName(id: string) {
  return `paypal-checkout-${id}`
}

export function hashCheckoutToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export async function getOwnedCheckout(id: string, token?: string) {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null

  return prisma.payPalCheckoutOrder.findFirst({
    where: {
      id,
      ownerTokenHash: hashCheckoutToken(token),
      createdAt: { gte: new Date(Date.now() - checkoutLifetimeSeconds * 1000) },
    },
  })
}

type PayPalCapture = {
  id?: string
  status?: string
  purchase_units?: {
    payments?: {
      captures?: { id?: string; status?: string; amount?: { currency_code?: string; value?: string } }[]
    }
  }[]
}

export function matchesCompletedCapture(result: unknown, expected: {
  id: string
  currency: string
  total: Prisma.Decimal
}) {
  const order = result as PayPalCapture | null
  if (order?.id !== expected.id || order.status !== 'COMPLETED'
      || !Array.isArray(order.purchase_units) || order.purchase_units.length !== 1) return false

  const captures = order.purchase_units[0]?.payments?.captures
  if (!Array.isArray(captures) || captures.length !== 1) return false

  const capture = captures[0]
  const amount = capture?.amount
  return !!capture?.id && capture.status === 'COMPLETED'
    && amount?.currency_code === expected.currency && typeof amount.value === 'string'
    && /^\d{1,10}(\.\d{1,2})?$/.test(amount.value) && expected.total.equals(amount.value)
}
