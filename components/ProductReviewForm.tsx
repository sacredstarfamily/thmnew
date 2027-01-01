'use client'

import { useActionState } from 'react'
import { submitProductReview } from '@/app/actions/reviewActions'

export function ProductReviewForm({ productId, name }: { productId: string; name: string }) {
  const [state, action, pending] = useActionState(submitProductReview, { message: '', success: false })
  if (state.success) return <p role="status" className="rounded-xl bg-[#e9eee5] p-4">{state.message}</p>

  return (
    <form action={action} className="mt-5 grid gap-3 rounded-xl border border-[#18372c]/15 p-4">
      <h4 className="font-semibold">Write your verified purchase review</h4>
      <input type="hidden" name="productId" value={productId} />
      <label className="grid gap-1 text-sm font-medium">
        Public reviewer name
        <input name="authorName" required maxLength={80} defaultValue={name} autoComplete="nickname" className="rounded-lg border border-[#18372c]/30 bg-white p-2" />
      </label>
      <fieldset>
        <legend className="text-sm font-medium">Rating</legend>
        <div className="mt-1 flex flex-wrap gap-3">
          {[1, 2, 3, 4, 5].map(rating => (
            <label key={rating} className="flex cursor-pointer items-center gap-1">
              <input type="radio" required name="rating" value={rating} />
              <span>{rating}<span aria-hidden="true"> ★</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1 text-sm font-medium">
        Your experience
        <textarea name="body" required minLength={10} maxLength={2000} rows={4} className="rounded-lg border border-[#18372c]/30 bg-white p-2" />
      </label>
      <p className="text-xs text-[#50665e]">Your name, rating and review will be public after moderation. Please omit private information and describe your genuine experience.</p>
      {state.message && <p role="alert" className="text-sm text-red-800">{state.message}</p>}
      <button type="submit" disabled={pending} className="justify-self-start rounded-full bg-[#18372c] px-5 py-2 font-semibold text-white disabled:opacity-60">{pending ? 'Submitting…' : 'Submit review'}</button>
    </form>
  )
}
