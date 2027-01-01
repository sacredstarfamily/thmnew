export type PublicReview = {
  authorName: string
  rating: number
  body: string
  createdAt: Date
}

export function validateReview(input: {
  productId: unknown
  authorName: unknown
  rating: unknown
  body: unknown
}) {
  const { productId, authorName, rating, body } = input
  if (typeof productId !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(productId)
      || typeof authorName !== 'string' || typeof body !== 'string'
      || typeof rating !== 'string' || !/^[1-5]$/.test(rating)) return null
  const name = authorName.trim().replace(/\s+/g, ' ')
  const comment = body.trim()
  if (!name || name.length > 80 || name.includes('@') || comment.length < 10 || comment.length > 2000) return null
  return { productId, authorName: name, rating: Number(rating), body: comment }
}

export function summarizeReviews(reviews: PublicReview[]) {
  if (!reviews.length) return null
  const average = Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(2))
  return { average, count: reviews.length }
}

// Input is the same published reviews used to render the product's visible review section.
export function reviewStructuredData(reviews: PublicReview[]) {
  const summary = summarizeReviews(reviews)
  if (!summary) return {}
  return {
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: summary.average,
      reviewCount: summary.count,
      bestRating: 5,
      worstRating: 1,
    },
    review: reviews.map(review => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: review.authorName },
      datePublished: review.createdAt.toISOString().slice(0, 10),
      reviewBody: review.body,
      reviewRating: { '@type': 'Rating', ratingValue: review.rating, bestRating: 5, worstRating: 1 },
    })),
  }
}
