import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthService } from '@/lib/auth'
import Link from 'next/link'
import { SavedDiscoverProfile } from '@/components/SavedDiscoverProfile'
import { WalletDisplay } from '@/components/WalletDisplay'

export default async function DashboardPage() {
  const token = (await cookies()).get('auth-token')?.value
  const payload = token ? AuthService.verifyToken(token) : null
  const user = payload ? await AuthService.getUserById(payload.id) : null
  if (!user) redirect('/login?redirect=/dashboard')

  return (
    <div>
      <section className="overflow-hidden bg-[radial-gradient(circle_at_85%_12%,rgba(230,200,117,0.17),transparent_35%),linear-gradient(135deg,#102f28,#1d4a3d_55%,#12352d)] text-[#f7f2e8]">
        <div className="mx-auto max-w-7xl px-6 pb-12 pt-9 sm:pb-16 sm:pt-12 lg:px-10">
          <h1 className="max-w-4xl break-words font-serif text-4xl leading-tight tracking-[-0.04em] text-[#fffaf0] sm:text-6xl">Welcome back, {user.name || user.email.split('@')[0]}.</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#dce5df]">Make space for what matters. Revisit your personal Discover profile and continue your natural wellness journey.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/discover#explorer" className="rounded-full bg-[#e6c875] px-6 py-3 text-sm font-semibold text-[#18372c] transition hover:bg-[#fff1a8]">Explore Discover</Link>
            <Link href="/shop" className="rounded-full border border-[#f7f2e8]/40 px-6 py-3 text-sm font-semibold transition hover:border-[#e6c875] hover:text-[#e6c875]">Visit the shop</Link>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
        <SavedDiscoverProfile />
        <section aria-labelledby="account-links" className="rounded-[1.75rem] border border-[#18372c]/15 bg-[#fffdf7] p-5 sm:p-8">
          <h2 id="account-links" className="font-serif text-2xl">Your account</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link href="/profile" prefetch={false} className="group rounded-2xl border border-[#18372c]/15 p-5 transition hover:border-[#7f9a85] hover:bg-[#e9eee5]">
              <span className="flex items-center justify-between gap-3 font-serif text-xl">Personal profile <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span></span>
              <span className="mt-2 block text-sm leading-6 text-[#50665e]">View your account details and saved wellness selections.</span>
            </Link>
            <Link href="/settings" className="group rounded-2xl border border-[#18372c]/15 p-5 transition hover:border-[#7f9a85] hover:bg-[#e9eee5]">
              <span className="flex items-center justify-between gap-3 font-serif text-xl">Account settings <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span></span>
              <span className="mt-2 block text-sm leading-6 text-[#50665e]">Manage your name and email address.</span>
            </Link>
          </div>
        </section>
        <WalletDisplay />
      </div>
    </div>
  )
}
