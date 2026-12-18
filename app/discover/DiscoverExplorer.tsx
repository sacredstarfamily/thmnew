'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { concerns, constitutions, elementLenses, emptyProfile, exploreHerbs, signs, sources, validateProfile, type Profile, type Safety } from '@/lib/discover'

const panel = 'rounded-[1.5rem] border border-[#18372c]/15 bg-[#fffdf7] p-5 shadow-[0_15px_35px_-30px_rgba(24,55,44,0.5)] sm:p-7'
const primary = 'rounded-full bg-[#18372c] px-5 py-3 text-sm font-semibold text-[#fffaf0] transition hover:bg-[#2c5746] focus-visible:outline focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50'
const secondary = 'rounded-full border border-[#18372c]/30 px-4 py-2.5 text-sm font-semibold transition hover:bg-[#e9eee5] focus-visible:outline focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50'
const chosen = (active: boolean) => 'rounded-xl border px-3 py-3 text-left transition focus-visible:outline focus-visible:outline-offset-2 ' + (active ? 'border-[#18372c] bg-[#e5eee2] text-[#18372c] ring-1 ring-[#18372c]' : 'border-[#18372c]/15 bg-[#faf8f0] hover:border-[#7f9a85]')

function SourceLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-[#315f4e] underline underline-offset-2 hover:text-[#18372c]">{children}</a>
}

export default function DiscoverExplorer() {
  const [profile, setProfile] = useState<Profile>(emptyProfile)
  const [safety, setSafety] = useState<Safety>('unanswered')
  const [showResults, setShowResults] = useState(false)
  const [account, setAccount] = useState<'loading' | 'guest' | 'member' | 'unavailable'>('loading')
  const [saved, setSaved] = useState<Profile | null>(null)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [signIn, setSignIn] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const results = useRef<HTMLElement>(null)
  const savePanel = useRef<HTMLElement>(null)

  async function refreshAccount(signal?: AbortSignal) {
    try {
      const response = await fetch('/api/discover/profile', { cache: 'no-store', signal })
      if (response.status === 401) {
        setAccount('guest')
        setSaved(null)
        return
      }
      if (!response.ok) throw new Error('Unavailable')
      const data = await response.json()
      setAccount('member')
      setSaved(validateProfile(data.profile))
    } catch {
      if (!signal?.aborted) setAccount('unavailable')
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    void refreshAccount(controller.signal)
    return () => controller.abort()
  }, [])

  const sign = signs.find(s => s.id === profile.sunSign)
  const constitution = constitutions.find(c => c.id === profile.constitution)
  const lens = sign ? elementLenses[sign.element] : undefined
  const matches = exploreHerbs(profile, safety)
  const needsReview = safety === 'review' || profile.constitution === 'special' || profile.concerns.includes('other')

  function updateProfile(next: Profile) {
    setProfile(next)
    setConsent(false)
    setStatus('')
  }

  function toggleConcern(id: string) {
    updateProfile({ ...profile, concerns: profile.concerns.includes(id) ? profile.concerns.filter(c => c !== id) : [...profile.concerns, id] })
  }

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setStatus(typeof data.error === 'string' ? data.error : 'Unable to sign in.')
        return
      }
      setSignIn(false)
      setPassword('')
      setEmail('')
      await refreshAccount()
      setStatus('Signed in. Your current selections have not been saved.')
    } catch {
      setStatus('Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (!consent || account !== 'member') return
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch('/api/discover/profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, consent: true }),
      })
      if (response.status === 401) { setAccount('guest'); setSaved(null); setStatus('Sign in again to save.'); return }
      if (!response.ok) throw new Error('Save failed')
      const data = await response.json()
      setSaved(validateProfile(data.profile))
      setConsent(false)
      setStatus('Your profile is saved.')
    } catch {
      setStatus('The profile was not saved. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (account !== 'member' || !window.confirm('Permanently delete your saved Discover profile?')) return
    setBusy(true)
    setStatus('')
    try {
      const response = await fetch('/api/discover/profile', { method: 'DELETE', headers: { 'Content-Type': 'application/json' } })
      if (response.status === 401) { setAccount('guest'); setSaved(null); setStatus('Sign in again to delete your saved profile.'); return }
      if (!response.ok) throw new Error('Delete failed')
      setSaved(null)
      setConsent(false)
      setStatus('Your saved profile was deleted. Current selections remain on this page until you reset or leave.')
    } catch {
      setStatus('Unable to delete your profile. Try again.')
    } finally {
      setBusy(false)
    }
  }

  function show() {
    setShowResults(true)
    window.requestAnimationFrame(() => results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl">Your botanical exploration</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#50665e]">Choose what resonates with you. No account required, and your selections stay in this page unless you explicitly save them. This is an educational guide, not a diagnosis or a treatment plan.</p>
        </div>
        <button type="button" className={secondary} onClick={() => savePanel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{account === 'member' ? 'My Discover profile' : 'Sign in to save'}</button>
      </div>
      <div className="grid gap-7 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="space-y-6">
          <section className={panel}>
            <h3 className="font-serif text-2xl">Western astrology</h3>
            <p className="mt-2 text-sm leading-6 text-[#50665e]">Choose your sun sign, if you know it. Astrology is a symbolic lens for reflection, not a medical basis for selecting herbs.</p>
            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4" role="group" aria-label="Sun sign">
              {signs.map(item => (
                <button key={item.id} type="button" aria-pressed={profile.sunSign === item.id} className={chosen(profile.sunSign === item.id)} onClick={() => updateProfile({ ...profile, sunSign: profile.sunSign === item.id ? '' : item.id })}>
                  <span className="block text-2xl font-serif" aria-hidden="true">{item.symbol}</span>
                  <span className="block text-sm font-semibold">{item.name}</span>
                  <span className="text-xs text-[#50665e]">{item.element}</span>
                </button>
              ))}
            </div>
            <button type="button" className="mt-3 text-sm font-medium underline underline-offset-2" onClick={() => updateProfile({ ...profile, sunSign: '' })}>Skip astrology</button>
          </section>
          <section className={panel}>
            <h3 className="font-serif text-2xl">Chinese constitution (body type)</h3>
            <p className="mt-2 text-sm leading-6 text-[#50665e]">Traditional Chinese Medicine describes nine constitution types. Select one you already identify with, or choose “Not sure.” This is not the validated constitution questionnaire or a substitute for a practitioner.</p>
            <label htmlFor="constitution" className="mt-5 block text-sm font-semibold">Constitution</label>
            <select id="constitution" value={profile.constitution} onChange={e => updateProfile({ ...profile, constitution: e.target.value })} className="mt-2 w-full rounded-xl border border-[#18372c]/25 bg-[#faf8f0] p-3 text-base focus-visible:outline focus-visible:outline-offset-2">
              {constitutions.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <p className="mt-3 text-sm text-[#50665e]">{constitution?.description}</p>
            <p className="mt-3 text-xs leading-5 text-[#50665e]">Traditional terms such as qi, yin, yang and dampness are concepts within TCM and not medical diagnoses. <SourceLink href={sources.constitution}>Read about the constitution framework.</SourceLink></p>
          </section>
          <section className={panel}>
            <h3 className="font-serif text-2xl">What is on your mind?</h3>
            <p className="mt-2 text-sm leading-6 text-[#50665e]">Select current concerns to find relevant reading. You do not need to enter private medical details.</p>
            <div role="group" aria-label="Current concerns" className="mt-5 grid gap-2 sm:grid-cols-2">
              {concerns.map(c => <button type="button" key={c.id} aria-pressed={profile.concerns.includes(c.id)} className={chosen(profile.concerns.includes(c.id)) + ' flex min-h-12 items-center justify-between gap-2 text-sm font-medium'} onClick={() => toggleConcern(c.id)}>{c.name}<span aria-hidden="true">{profile.concerns.includes(c.id) ? '✓' : '+'}</span></button>)}
            </div>
            <p className="mt-4 text-xs leading-5 text-[#50665e]">New, persistent, unexplained or worsening symptoms need medical evaluation. Herbs should not delay care.</p>
          </section>
          <section className={panel}>
            <h3 className="font-serif text-2xl">A moment for safety</h3>
            <p className="mt-2 text-sm leading-6 text-[#50665e]">Herbs can cause side effects and interact with medicines. Choose the first option that applies to you. This answer is never saved.</p>
            <fieldset className="mt-5 space-y-3">
              <legend className="sr-only">Safety check</legend>
              {[
                { value: 'urgent', label: 'I have severe or urgent symptoms', detail: 'For example, chest pain, difficulty breathing, sudden weakness, severe bleeding or a severe allergic reaction.' },
                { value: 'review', label: 'I need a safety review / I’m not sure', detail: 'I take medicines or supplements, have a medical condition or allergies, am pregnant or breastfeeding, am under 18, or have surgery planned.' },
                { value: 'clear', label: 'None of the above applies to me', detail: 'I am an adult exploring general educational information.' },
              ].map(option => (
                <label key={option.value} className={chosen(safety === option.value) + ' flex cursor-pointer items-start gap-3'}>
                  <input type="radio" name="discover-safety" value={option.value} checked={safety === option.value} onChange={() => { setSafety(option.value as Safety); setShowResults(false) }} className="mt-1 size-4 shrink-0 accent-[#18372c]" />
                  <span><span className="block text-sm font-semibold">{option.label}</span><span className="mt-1 block text-xs leading-5 text-[#50665e]">{option.detail}</span></span>
                </label>
              ))}
            </fieldset>
            {safety === 'urgent' && <div role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"><strong>Seek emergency care now.</strong> Call your local emergency number (911 in the U.S.). Do not wait for herbal advice. <a className="underline" href={sources.emergencies} target="_blank" rel="noopener noreferrer">Emergency signs</a></div>}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" disabled={safety === 'unanswered'} className={primary} onClick={show}>Explore my reading guide</button>
              <button type="button" className={secondary} onClick={() => { updateProfile(emptyProfile); setSafety('unanswered'); setShowResults(false) }}>Reset selections</button>
            </div>
          </section>
        </div>
        <aside className="space-y-6">
          <section className="rounded-[1.5rem] bg-[#18372c] p-6 text-[#fffaf0] sm:p-7">
            <h3 className="font-serif text-2xl">Your element</h3>
            {sign && lens ? <>
              <div className="mt-6 flex items-center gap-4"><span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#e6c875]/50 text-4xl text-[#e6c875]">{sign.symbol}</span><div><p className="text-xl font-semibold">{sign.name}</p><p className="font-serif italic text-[#e6c875]">{sign.element} · {lens.theme}</p></div></div>
              <p className="mt-5 text-sm leading-6 text-[#dce5df]">{lens.reflection}</p>
              {safety === 'clear' && !needsReview && <p className="mt-4 text-sm text-[#dce5df]">Botanical motif: <strong>{lens.motif}</strong>. An editorial symbolic association, not a traditional prescription.</p>}
            </> : <p className="mt-3 text-sm leading-6 text-[#dce5df]">Your zodiac element will appear here if you choose a sun sign. You can also explore without it.</p>}
            <p className="mt-4 text-xs leading-5 text-[#dce5df]">The four Western elements are distinct from the Chinese five phases (wood, fire, earth, metal and water). There is no established medical connection between zodiac signs and herb suitability.</p>
          </section>
          <section id="saved-profile" ref={savePanel} className={panel + ' scroll-mt-6'}>
            <h3 className="font-serif text-2xl">Your Discover profile</h3>
            <p className="mt-2 text-sm leading-6 text-[#50665e]">Save your sign, selected constitution and concern categories to your existing Themiracle account. No birth date, safety-screen answers or medication details are stored.</p>
            {account === 'loading' && <p className="mt-4 text-sm text-[#50665e]">Checking whether you are signed in…</p>}
            {account === 'unavailable' && <><p className="mt-4 text-sm text-[#50665e]">Profile service is temporarily unavailable. Guest exploration still works.</p><button type="button" className={secondary + ' mt-3'} onClick={() => void refreshAccount()}>Try again</button></>}
            {account === 'guest' && (
              <div className="mt-5">
                {!signIn ? <button type="button" className={primary} onClick={() => setSignIn(true)}>Sign in without leaving</button> : (
                  <form onSubmit={login} className="space-y-3">
                    <label className="block text-sm font-semibold">Email<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full rounded-lg border border-[#18372c]/25 p-3 font-normal" /></label>
                    <label className="block text-sm font-semibold">Password<input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-1 block w-full rounded-lg border border-[#18372c]/25 p-3 font-normal" /></label>
                    <div className="flex flex-wrap gap-2"><button disabled={busy} type="submit" className={primary}>{busy ? 'Signing in…' : 'Sign in'}</button><button disabled={busy} type="button" className={secondary} onClick={() => { setSignIn(false); setPassword('') }}>Cancel</button></div>
                  </form>
                )}
                <p className="mt-4 text-sm text-[#50665e]">New here? <Link href="/signup" className="font-semibold underline">Create an account</Link> and return to Discover after verification. Your current guest selections will not follow you.</p>
              </div>
            )}
            {account === 'member' && (
              <div className="mt-5 space-y-4">
                {saved && <div className="rounded-xl border border-[#7f9a85]/40 bg-[#e9eee5] p-3 text-sm">
                  <p className="font-medium">Saved profile available</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" disabled={busy} className={secondary} onClick={() => { updateProfile(saved); setSafety('unanswered'); setShowResults(false); setStatus('Saved profile loaded. Complete the safety check again.') }}>Load saved profile</button>
                    <button type="button" disabled={busy} className="text-sm font-medium text-[#8a302b] underline" onClick={remove}>Delete saved profile</button>
                  </div>
                </div>}
                <label className="flex items-start gap-3 text-sm leading-6"><input type="checkbox" checked={consent} disabled={busy} onChange={e => setConsent(e.target.checked)} className="mt-1 size-4 shrink-0 accent-[#18372c]" /><span>I choose to store my selected wellness concerns, constitution and sun sign in my account. I can delete the saved profile here at any time.</span></label>
                <button type="button" disabled={!consent || busy} className={primary} onClick={save}>{busy ? 'Working…' : 'Save my profile'}</button>
              </div>
            )}
            <p role="status" aria-live="polite" className="mt-4 text-sm font-medium">{status}</p>
            {account === 'member' && <Link href="/profile" prefetch={false} className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">View my account profile</Link>}
          </section>
          <section className={panel}>
            <h3 className="font-serif text-xl">How this guide works</h3>
            <p className="mt-3 text-sm leading-6 text-[#50665e]">Traditional uses are identified as historical context. Research findings and cautions are separate. The guide selects relevant reading topics, not herbs to take, dosage, or combinations. Astrology only adds symbolic context.</p>
            <p className="mt-3 text-sm leading-6 text-[#50665e]">Consult a clinician or qualified herbal practitioner before using any medicinal herb.</p>
          </section>
        </aside>
      </div>
      {showResults && (
        <section ref={results} aria-live="polite" className="mt-10 scroll-mt-5">
          <h2 className="font-serif text-3xl sm:text-4xl">Your reading guide</h2>
          <p className="mt-2 text-sm leading-6 text-[#50665e]">Explore the references behind each entry. A match means a related topic in the literature, never that the plant is appropriate or effective for you.</p>
          {safety === 'urgent' ? <div className="mt-5 rounded-xl border border-red-300 bg-red-50 p-5 text-red-900"><strong>Seek emergency care now.</strong> No herb suggestions are available for urgent symptoms.</div> : needsReview ? <div className="mt-5 rounded-xl border border-[#a18857]/40 bg-[#fff7e5] p-5 text-[#644e22]"><h3 className="font-semibold">A professional review is the next step.</h3><p className="mt-2 text-sm leading-6">We will not match herbs to these selections. Bring your questions and a list of medicines, supplements and allergies to your clinician or pharmacist. <SourceLink href={sources.interactions}>Learn about herb–drug interactions.</SourceLink></p></div> : matches.length ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {matches.map(({ herb, topicMatch, constitutionMatch }) => (
                <article key={herb.id} className={panel + ' flex flex-col'}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-sm font-semibold text-[#846b38]">{herb.chinese}</p><h3 className="mt-1 font-serif text-3xl">{herb.name}</h3><p className="mt-1 text-sm italic text-[#50665e]">{herb.latin} · {herb.part}</p></div>
                    <span className="rounded-full bg-[#e9eee5] px-3 py-1.5 text-xs font-medium">{herb.nature}</span>
                  </div>
                  <p className="mt-4 text-xs font-medium text-[#50665e]">Related reading: {[...topicMatch, ...(constitutionMatch ? ['selected constitution'] : [])].join(' · ')}</p>
                  <dl className="mt-5 space-y-4 text-sm leading-6">
                    <div><dt className="font-semibold">Traditional context</dt><dd className="text-[#50665e]">{herb.tradition}</dd></div>
                    <div><dt className="font-semibold">Research & limitations</dt><dd className="text-[#50665e]">{herb.evidence}</dd></div>
                    <div className="rounded-lg bg-[#f2ebdc] p-3"><dt className="font-semibold">Safety considerations</dt><dd>{herb.cautions}</dd></div>
                  </dl>
                  <ul className="mt-auto space-y-1.5 pt-5 text-xs leading-5">{herb.references.map(ref => <li key={ref.url}><SourceLink href={ref.url}>{ref.label}</SourceLink></li>)}</ul>
                </article>
              ))}
            </div>
          ) : <div className="mt-5 rounded-xl border border-[#18372c]/15 bg-[#fffdf7] p-5 text-sm leading-6 text-[#50665e]">There are no relevant entries for these selections in our current library. You can explore different topics or discuss your questions with a qualified practitioner.</div>}
        </section>
      )}
      <section className="mt-12 border-t border-[#18372c]/15 pt-7">
        <h2 className="font-serif text-2xl">Our sources</h2>
        <ul className="mt-4 grid gap-3 text-sm leading-6 sm:grid-cols-2">
          <li><SourceLink href={sources.tcm}>NIH NCCIH — Traditional Chinese Medicine: What You Need to Know</SourceLink></li>
          <li><SourceLink href={sources.constitution}>Research on the nine-type TCM constitution framework</SourceLink></li>
          <li><SourceLink href={sources.astrology}>Historical research on zodiac triplicities</SourceLink></li>
          <li><SourceLink href={sources.interactions}>NIH NCCIH — Herb-drug interactions</SourceLink></li>
        </ul>
      </section>
    </>
  )
}

