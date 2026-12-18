import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { AuthService } from '@/lib/auth'
import Link from 'next/link'
import { MobileNav } from '@/components/MobileNav'
import { BrandMark } from '@/components/BrandMark'
import { WalletProvider } from '@/context/WalletProvider'
import { WalletButton } from '@/components/WalletButton'

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get('auth-token')?.value
  const payload = token ? AuthService.verifyToken(token) : null
  const user = payload ? await AuthService.getUserById(payload.id) : null
  if (!user) redirect('/login?redirect=/dashboard')

  const isAdmin = AuthService.isAdmin(user)
  const links = [
    { href: '/discover', label: 'Discover' },
    { href: '/shop', label: 'Shop' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/profile', label: 'Profile' },
    { href: '/settings', label: 'Settings' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ]

  return (
    <WalletProvider>
      <div className="min-h-screen bg-[#f7f2e8] bg-linear-to-br from-[#f7f2e8] via-[#f1e6cf] to-[#dce5d7] text-[#18372c]">
        <header className="relative z-20 border-b border-[#e6c875]/20 bg-[#102f28] text-[#f7f2e8]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
            <BrandMark compact inverted />
            <nav aria-label="Account navigation" className="hidden flex-wrap items-center justify-end gap-x-2 gap-y-1 text-sm font-medium lg:flex xl:gap-x-4">
              {links.map(link => <Link key={link.href} href={link.href} prefetch={false} className="px-1 py-2 transition hover:text-[#e6c875] focus-visible:outline focus-visible:outline-offset-4">{link.label}</Link>)}
            </nav>
            <div className="hidden shrink-0 items-center gap-3 lg:flex">
              <WalletButton />
              <form action="/api/auth/logout" method="POST">
                <button className="rounded-full border border-[#f7f2e8]/35 px-4 py-2 text-sm font-medium transition hover:border-[#e6c875] hover:text-[#e6c875]">Logout</button>
              </form>
            </div>
            <MobileNav isAdmin={isAdmin} />
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-[#18372c]/15 bg-[#f7f2e8] px-5 py-7 sm:px-8 lg:px-10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-sm text-[#50665e]">
            <BrandMark compact />
            <Link href="/" className="font-medium underline underline-offset-4">Return to home</Link>
          </div>
        </footer>
      </div>
    </WalletProvider>
  )
}
