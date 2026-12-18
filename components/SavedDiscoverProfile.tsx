'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { concerns, constitutions, elementLenses, signs, validateProfile, type Profile } from '@/lib/discover'

type ProfileState =
  | { status: 'loading' | 'empty' | 'unavailable' | 'unauthorized' }
  | { status: 'saved'; profile: Profile }

const action = 'inline-flex items-center justify-center rounded-full border border-[#18372c]/30 px-5 py-2.5 text-sm font-semibold transition hover:bg-[#18372c] hover:text-[#fffaf0] focus-visible:outline focus-visible:outline-offset-4'
const primary = 'inline-flex items-center justify-center rounded-full bg-[#18372c] px-5 py-2.5 text-sm font-semibold text-[#fffaf0] transition hover:bg-[#2c5746] focus-visible:outline focus-visible:outline-offset-4'

export function SavedDiscoverProfile() {
  const [state, setState] = useState<ProfileState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/discover/profile', { cache: 'no-store', signal: controller.signal })
        if (controller.signal.aborted) return
        if (response.status === 401) {
          setState({ status: 'unauthorized' })
          return
        }
        if (!response.ok) throw new Error('Profile service unavailable')
        const data = await response.json()
        if (controller.signal.aborted) return
        if (data.profile === null) {
          setState({ status: 'empty' })
          return
        }
        const profile = validateProfile(data.profile)
        setState(profile ? { status: 'saved', profile } : { status: 'unavailable' })
      } catch {
        if (!controller.signal.aborted) setState({ status: 'unavailable' })
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt])

  const profile = state.status === 'saved' ? state.profile : null
  const sign = signs.find(item => item.id === profile?.sunSign)
  const constitution = constitutions.find(item => item.id === profile?.constitution)
  const selectedConcerns = concerns.filter(item => profile?.concerns.includes(item.id))

  return (
    <section aria-labelledby="saved-discover-title" className="overflow-hidden rounded-[1.75rem] border border-[#18372c]/15 bg-[#fffdf7] shadow-[0_20px_45px_-35px_rgba(24,55,44,0.55)]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#18372c]/10 px-5 py-6 sm:px-8">
        <div>
          <h2 id="saved-discover-title" className="font-serif text-3xl tracking-tight">Your Discover profile</h2>
          <p className="mt-2 text-sm leading-6 text-[#50665e]">Your personal selections, saved privately to your account.</p>
        </div>
        {state.status === 'saved' && <Link href="/discover#saved-profile" prefetch={false} className={action}>Manage saved profile</Link>}
      </div>
      {profile ? (
        <>
          <div className="grid gap-4 p-5 sm:p-8 lg:grid-cols-3">
            <div className="rounded-2xl bg-[radial-gradient(circle_at_95%_5%,#46705a,transparent_60%),linear-gradient(135deg,#102f28,#183b32)] p-5 text-[#fffaf0]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e6c875]">Western astrology</p>
              <div className="mt-5 flex items-center gap-4">
                <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full border border-[#e6c875]/50 font-serif text-3xl text-[#e6c875]">{sign ? sign.symbol + '\uFE0E' : '☉'}</span>
                <div>
                  <p className="font-serif text-2xl">{sign?.name || 'Not selected'}</p>
                  {sign && <p className="text-sm text-[#e6c875]">{sign.element} element</p>}
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#dce5df]">{sign ? elementLenses[sign.element].theme : 'You can explore without choosing a sun sign.'}</p>
              <p className="mt-2 text-xs text-[#dce5df]">Symbolic reflection, not medical guidance.</p>
            </div>
            <div className="rounded-2xl border border-[#18372c]/10 bg-[#e9eee5] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#50665e]">Chinese constitution</p>
              <p className="mt-5 font-serif text-2xl leading-tight">{constitution?.name || 'Not selected'}</p>
              {constitution && <p className="mt-3 text-sm leading-6 text-[#50665e]">{constitution.description}</p>}
              <p className="mt-3 text-xs leading-5 text-[#50665e]">Self-selected traditional body type, not a medical diagnosis.</p>
            </div>
            <div className="rounded-2xl border border-[#18372c]/10 bg-[#f4eddf] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#50665e]">Wellness concerns</p>
              {selectedConcerns.length > 0 ? (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {selectedConcerns.map(item => <li key={item.id} className="rounded-full border border-[#18372c]/15 bg-[#fffdf7] px-3 py-2 text-sm font-medium">{item.name}</li>)}
                </ul>
              ) : <p className="mt-5 font-serif text-xl">None selected</p>}
              <p className="mt-3 text-xs leading-5 text-[#50665e]">Your saved topics for educational reading.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#18372c]/10 px-5 py-5 sm:px-8">
            <p className="max-w-xl text-sm leading-6 text-[#50665e]">Return to Discover to update or delete these selections and complete a fresh safety check before exploring herbal reading.</p>
            <Link href="/discover#explorer" prefetch={false} className={primary}>Explore Discover</Link>
          </div>
        </>
      ) : (
        <div aria-live="polite" className="p-5 sm:p-8">
          {state.status === 'loading' && <p role="status" className="text-sm text-[#50665e]">Loading your saved selections…</p>}
          {state.status === 'empty' && (
            <div className="rounded-2xl border border-dashed border-[#18372c]/25 bg-[#f7f2e8] p-6 sm:p-8">
              <h3 className="font-serif text-2xl">Begin with yourself.</h3>
              <p className="mt-3 max-w-lg text-sm leading-6 text-[#50665e]">You haven&apos;t saved a Discover profile yet. Explore your zodiac sign, traditional body type and wellness interests, then choose whether to save them.</p>
              <Link href="/discover#explorer" className={primary + ' mt-5'}>Discover your nature</Link>
            </div>
          )}
          {state.status === 'unavailable' && (
            <div className="space-y-4">
              <p className="text-sm leading-6 text-[#50665e]">We couldn&apos;t load your saved selections right now. This does not mean your profile was deleted.</p>
              <button type="button" className={action} onClick={() => { setState({ status: 'loading' }); setAttempt(value => value + 1) }}>Try again</button>
            </div>
          )}
          {state.status === 'unauthorized' && (
            <div className="space-y-4">
              <p className="text-sm leading-6 text-[#50665e]">Sign in with a verified account to access your saved Discover profile.</p>
              <Link href="/discover#saved-profile" className={action}>Go to Discover</Link>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
