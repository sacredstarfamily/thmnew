import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyProfile, exploreHerbs, signs, validateProfile } from '../lib/discover.ts'

const profile = { sunSign: 'aries', constitution: 'yang-deficient', concerns: ['nausea'] }
test('match includes relevant sourced reading, not a dose', () => {
  const results = exploreHerbs(profile, 'clear')
  assert.equal(results[0].herb.id, 'ginger')
  assert.ok(results.every(match => match.herb.references.length >= 2))
})
test('urgent high-risk and unknown screens never match herbs', () => {
  for (const safety of ['urgent', 'review', 'unanswered']) assert.deepEqual(exploreHerbs(profile, safety), [])
})
test('special constitution or ongoing symptoms require professional review', () => {
  assert.deepEqual(exploreHerbs({ ...profile, constitution: 'special' }, 'clear'), [])
  assert.deepEqual(exploreHerbs({ ...profile, concerns: ['other', 'nausea'] }, 'clear'), [])
})
test('astrology alone does not select herbs for health', () => {
  for (const sign of signs) assert.deepEqual(exploreHerbs({ ...emptyProfile, sunSign: sign.id }, 'clear'), [])
})
test('persist only explicit allowable values and strip extra fields', () => {
  assert.deepEqual(validateProfile({ ...profile, concerns: ['nausea', 'nausea'], safety: 'urgent', userId: 'other' }), profile)
  assert.equal(validateProfile({ ...profile, sunSign: '<script>' }), null)
  assert.equal(validateProfile({ ...profile, constitution: 'invalid' }), null)
  assert.equal(validateProfile({ ...profile, concerns: ['invalid'] }), null)
  assert.equal(validateProfile({ ...profile, concerns: [2] }), null)
  assert.equal(validateProfile(null), null)
  assert.deepEqual(validateProfile(emptyProfile), emptyProfile)
})
