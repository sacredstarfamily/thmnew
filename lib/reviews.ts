import { AuthService } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function getReviewUser(token?: string) {
  const payload = token ? AuthService.verifyToken(token) : null
  if (!payload) return null
  return prisma.user.findUnique({
    where: { id: payload.id },
    select: { id: true, isVerified: true, role: true, name: true },
  })
}

export async function hasPurchasedProduct(userId: string, productId: string) {
  return !!(await prisma.payPalCheckoutOrder.findFirst({
    where: { userId, capturedAt: { not: null }, items: { some: { productId } } },
    select: { id: true },
  }))
}
