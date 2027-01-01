import Link from 'next/link'
import { ProductReviewForm } from '@/components/ProductReviewForm'
import { summarizeReviews, type PublicReview } from '@/lib/review-data'

export type ReviewEligibility = 'guest' | 'not-purchased' | 'eligible' | 'submitted' | 'unverified'

export function ProductReviews({ product, reviews, eligibility, name }: {
  product: { id: string; name: string }
  reviews: PublicReview[]
  eligibility: ReviewEligibility
  name: string
}) {
  const summary = summarizeReviews(reviews)
  return (
    <section className="mt-8 rounded-2xl border border-[#18372c]/15 bg-[#fffdf8] p-5 text-[#18372c]" aria-label={product.name + ' reviews'}>
      <h2 className="font-serif text-2xl">Customer reviews</h2>
      <h3 className="mt-1 font-medium">{product.name}</h3>
      {summary ? <>
        <p className="mt-3 font-semibold"><span className="text-[#a18857]" aria-hidden="true">★</span> {summary.average.toFixed(2)} / 5 · {summary.count} {summary.count === 1 ? 'review' : 'reviews'}</p>
        <ul className="mt-3 divide-y divide-[#18372c]/10">
          {reviews.map((review, index) => (
            <li key={index} className="py-4">
              <p className="font-semibold">{review.authorName} <span className="text-xs font-normal text-[#50665e]">· Verified purchase</span></p>
              <p className="text-sm">{review.rating} / 5 <span className="text-[#a18857]" aria-hidden="true">{'★'.repeat(review.rating)}</span> · <time dateTime={review.createdAt.toISOString()}>{review.createdAt.toISOString().slice(0, 10)}</time></p>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{review.body}</p>
            </li>
          ))}
        </ul>
      </> : <p className="mt-3 text-sm text-[#50665e]">No published reviews yet.</p>}
      {eligibility === 'eligible' && <ProductReviewForm productId={product.id} name={name} />}
      {eligibility === 'submitted' && <p className="mt-3 text-sm">You have already submitted a review for this product.</p>}
      {eligibility === 'guest' && <p className="mt-3 text-sm"><Link href="/login?redirect=/shop" className="font-semibold underline">Sign in</Link> before purchasing to leave a verified review.</p>}
      {eligibility === 'not-purchased' && <p className="mt-3 text-sm">Reviews are available after a completed purchase made while signed in.</p>}
      {eligibility === 'unverified' && <p className="mt-3 text-sm">Verify your account before purchasing to leave a review.</p>}
    </section>
  )
}
