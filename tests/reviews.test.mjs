import test from 'node:test'
import assert from 'node:assert/strict'
import { validateReview, reviewStructuredData, summarizeReviews } from '../lib/review-data.ts'

const review = { productId: 'product_1', authorName: 'Customer One', rating: '5', body: 'A helpful resource.' }
test('validate legitimate reviews and strip attacker-controlled extras', () => {
  assert.deepEqual(validateReview({...review, status: 'PUBLISHED', userId: 'other'}), {...review, rating: 5})
  assert.equal(validateReview({...review, rating: '0'}), null)
  assert.equal(validateReview({...review, rating: '6'}), null)
  assert.equal(validateReview({...review, rating: '4.5'}), null)
  assert.equal(validateReview({...review, authorName: 'private@example.com'}), null)
  assert.equal(validateReview({...review, productId: '../other'}), null)
  assert.equal(validateReview({...review, body: 'short'}), null)
  assert.equal(validateReview({...review, body: 'x'.repeat(2001)}), null)
})
test('empty review list produces no rating or review markup', () => {
  assert.equal(summarizeReviews([]), null)
  assert.deepEqual(reviewStructuredData([]), {})
})
test('markup and visible summary use the same exact published reviews', () => {
  const rows = [
    {authorName: 'Customer One', rating: 5, body: 'Helpful resource.', createdAt: new Date('2026-12-30T00:00:00Z')},
    {authorName: 'Customer Two', rating: 2, body: 'Could be improved.', createdAt: new Date('2026-12-31T00:00:00Z')},
  ]
  const summary = summarizeReviews(rows)
  const markup = reviewStructuredData(rows)
  assert.deepEqual(summary, {average: 3.5, count: 2})
  assert.equal(markup.aggregateRating.ratingValue, summary.average)
  assert.equal(markup.aggregateRating.reviewCount, summary.count)
  assert.equal(markup.review.length, 2)
  assert.equal(markup.review[1].reviewRating.ratingValue, 2)
  assert.equal(markup.review[1].datePublished, '2026-12-31')
})
