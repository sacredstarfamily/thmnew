'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getReviewUser, hasPurchasedProduct } from '@/lib/reviews'
import { validateReview } from '@/lib/review-data'

type ReviewActionState = { message: string; success: boolean }

export async function submitProductReview(_previous: ReviewActionState, form: FormData): Promise<ReviewActionState> {
  try {
    const user = await getReviewUser((await cookies()).get('auth-token')?.value)
    if (!user?.isVerified) return { success: false, message: 'Sign in with a verified account to write a review.' }

    const data = validateReview({
      productId: form.get('productId'),
      authorName: form.get('authorName'),
      rating: form.get('rating'),
      body: form.get('body'),
    })
    if (!data) return { success: false, message: 'Enter a public name, a rating from 1 to 5, and a review of 10–2,000 characters.' }
    if (!await hasPurchasedProduct(user.id, data.productId)) {
      return { success: false, message: 'Only verified purchasers of this product can submit a review.' }
    }
    await prisma.productReview.create({ data: { ...data, userId: user.id } })
    revalidatePath('/shop')
    revalidatePath('/admin')
    return { success: true, message: 'Thank you! Your review is awaiting moderation.' }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return { success: false, message: 'You have already submitted a review for this product.' }
    }
    console.error('Review submission failed:', error)
    return { success: false, message: 'Unable to save your review. Please try again.' }
  }
}

export async function moderateProductReview(form: FormData): Promise<void> {
  const user = await getReviewUser((await cookies()).get('auth-token')?.value)
  if (user?.role !== 'admin' || !user.isVerified) throw new Error('Admin access required')
  const id = form.get('id')
  const status = form.get('status')
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)
      || (status !== 'PUBLISHED' && status !== 'HIDDEN')) throw new Error('Invalid moderation action')
  await prisma.productReview.update({ where: { id }, data: { status } })
  revalidatePath('/admin')
  revalidatePath('/shop')
}
