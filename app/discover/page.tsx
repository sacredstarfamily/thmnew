import type { Metadata } from 'next'
import Link from 'next/link'
import { BrandMark } from '@/components/BrandMark'
import DiscoverExplorer from './DiscoverExplorer'

const title = 'Discover Botanical Traditions & Your Wellness Profile | themiracle.love'
const description = 'Explore Chinese herbal traditions, Western zodiac symbolism and botanical evidence and safety. Discover at your own pace, without an account.'

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: '/discover' },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: '/discover', siteName: 'themiracle.love', type: 'website' },
}

export default function DiscoverPage() {
  return (
    <div className="min-h-screen bg-[#f7f2e8] text-[#18372c]">
      <div className="overflow-hidden bg-[radial-gradient(circle_at_85%_30%,#34594b,transparent_50%),linear-gradient(125deg,#102f28,#183b32)] text-[#f7f2e8]">
        <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <BrandMark compact inverted />
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <Link href="/" className="hover:text-[#e6c875]">Home</Link>
            <Link href="/shop" className="hover:text-[#e6c875]">Shop</Link>
            <Link href="/discover" aria-current="page" className="border-b border-[#e6c875] pb-1 text-[#e6c875]">Discover</Link>
          </nav>
        </header>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-12 pt-6 sm:px-8 sm:pb-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="mb-4 text-sm font-semibold tracking-[0.2em] text-[#e6c875]">Natural Path · Botanical discovery</p>
            <h1 className="max-w-3xl font-serif text-5xl leading-[1.02] tracking-tight text-[#fffaf0] sm:text-7xl">Discover your nature.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#dce5df]">Explore the language of Chinese herbs, your Western zodiac element, and the wellness questions that are on your mind.</p>
            <a href="#explorer" className="mt-7 inline-flex rounded-full bg-[#e6c875] px-6 py-3 text-sm font-semibold text-[#18372c] transition hover:bg-[#fff1a8] focus-visible:outline focus-visible:outline-offset-4">Begin exploring <span aria-hidden="true" className="ml-3">↓</span></a>
          </div>
          <div aria-hidden="true" className="relative mx-auto hidden aspect-square w-full max-w-[285px] items-center justify-center rounded-full border border-[#e6c875]/50 bg-[#142e27]/35 lg:flex">
            <div className="absolute inset-5 rounded-full border border-dashed border-[#e6c875]/40" />
            <div className="absolute inset-[23%] flex items-center justify-center rounded-full border border-[#e6c875]/30 text-[4.5rem] font-serif text-[#e6c875]">☉</div>
            {['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'].map((symbol, i) => (
              <span key={symbol} style={{ left: 50 + 39 * Math.sin(i * Math.PI / 6) + '%', top: 50 - 39 * Math.cos(i * Math.PI / 6) + '%' }} className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl text-[#e6c875]">{symbol}</span>
            ))}
          </div>
        </section>
      </div>
      <main id="explorer" className="mx-auto max-w-7xl scroll-mt-4 px-5 py-10 sm:px-8 sm:py-14">
        <DiscoverExplorer />
      </main>
      <footer className="border-t border-[#18372c]/15 px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 text-sm text-[#50665e]">
          <BrandMark compact />
          <span>Educational wellness information, not a medical service.</span>
          <Link href="/shop" className="font-semibold underline underline-offset-4">Natural Path shop</Link>
        </div>
      </footer>
    </div>
  )
}
