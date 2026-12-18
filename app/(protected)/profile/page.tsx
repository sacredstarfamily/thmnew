import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { AuthService } from '@/lib/auth'
import { SavedDiscoverProfile } from '@/components/SavedDiscoverProfile'

export default async function ProfilePage() {
  const token = (await cookies()).get('auth-token')?.value
  const payload = token ? AuthService.verifyToken(token) : null
  const user = payload ? await AuthService.getUserById(payload.id) : null
  if (!user) redirect('/login?redirect=/profile')

  return (
    <div>
      <section className="bg-[radial-gradient(circle_at_85%_12%,rgba(230,200,117,0.17),transparent_35%),linear-gradient(135deg,#102f28,#1d4a3d_55%,#12352d)] text-[#f7f2e8]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-6 pb-12 pt-9 sm:gap-7 sm:pb-16 sm:pt-12 lg:px-10">
          <div aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-full border border-[#e6c875]/50 bg-[#e6c875]/10 font-serif text-4xl text-[#e6c875] sm:size-24">
            {(user.name || user.email).charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-4xl tracking-[-0.04em] text-[#fffaf0] sm:text-6xl">Your profile.</h1>
            <p className="mt-2 break-words text-lg text-[#dce5df]">{user.name || user.email.split('@')[0]}</p>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
        <SavedDiscoverProfile />
        <section aria-labelledby="account-details" className="rounded-[1.75rem] border border-[#18372c]/15 bg-[#fffdf7] p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="account-details" className="font-serif text-3xl tracking-tight">Account details</h2>
            <Link href="/settings" className="rounded-full border border-[#18372c]/30 px-5 py-2.5 text-sm font-semibold transition hover:bg-[#18372c] hover:text-[#fffaf0]">Edit account</Link>
          </div>
          <dl className="mt-6 grid gap-5 sm:grid-cols-3">
            <div className="min-w-0 rounded-2xl bg-[#f7f2e8] p-5">
              <dt className="text-sm font-medium text-[#50665e]">Name</dt>
              <dd className="mt-2 break-words font-serif text-xl">{user.name || 'Not provided'}</dd>
            </div>
            <div className="min-w-0 rounded-2xl bg-[#f7f2e8] p-5">
              <dt className="text-sm font-medium text-[#50665e]">Email</dt>
              <dd className="mt-2 break-all text-base font-medium">{user.email}</dd>
            </div>
            <div className="min-w-0 rounded-2xl bg-[#f7f2e8] p-5">
              <dt className="text-sm font-medium text-[#50665e]">Member since</dt>
              <dd className="mt-2 font-serif text-xl">{new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</dd>
            </div>
          </dl>
        </section>
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">← Back to dashboard</Link>
      </div>
    </div>
  )
}
