'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAppKit, useAppKitAccount } from '@reown/appkit/react'

export function MobileNav({ isAdmin }: { isAdmin: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const { open } = useAppKit()
  const { address, isConnected } = useAppKitAccount()
  const links = [
    { href: '/', label: 'Home' },
    { href: '/discover', label: 'Discover' },
    { href: '/shop', label: 'Shop' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/profile', label: 'Profile' },
    { href: '/settings', label: 'Settings' },
    ...(isAdmin ? [{ href: '/admin', label: 'Admin' }] : []),
  ]

  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setIsOpen(value => !value)} aria-expanded={isOpen} aria-controls="mobile-account-menu" aria-label={isOpen ? 'Close menu' : 'Open menu'} className="inline-flex items-center justify-center rounded-full border border-[#f7f2e8]/35 p-2.5 text-[#f7f2e8] transition hover:border-[#e6c875] hover:text-[#e6c875] focus-visible:outline focus-visible:outline-offset-4">
        <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={isOpen ? 'M6 18 18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
        </svg>
      </button>
      {isOpen && (
        <nav id="mobile-account-menu" aria-label="Mobile account navigation" className="absolute inset-x-0 top-full max-h-[75vh] overflow-auto border-b border-[#e6c875]/30 bg-[#102f28] p-5 text-[#f7f2e8] shadow-xl">
          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2">
            {links.map(link => <Link key={link.href} href={link.href} prefetch={false} onClick={() => setIsOpen(false)} className="rounded-xl border border-[#f7f2e8]/15 px-4 py-3 text-sm font-medium transition hover:border-[#e6c875] hover:text-[#e6c875]">{link.label}</Link>)}
          </div>
          <div className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center gap-3">
            <button type="button" onClick={() => { void open(); setIsOpen(false) }} className="rounded-full bg-[#e6c875] px-5 py-2.5 text-sm font-semibold text-[#18372c] transition hover:bg-[#fff1a8]">
              {isConnected ? `Wallet: ${address?.slice(0, 6)}…${address?.slice(-4)}` : 'Connect wallet'}
            </button>
            <form action="/api/auth/logout" method="POST">
              <button className="rounded-full border border-[#f7f2e8]/35 px-5 py-2.5 text-sm font-medium transition hover:text-[#e6c875]">Logout</button>
            </form>
          </div>
        </nav>
      )}
    </div>
  )
}
