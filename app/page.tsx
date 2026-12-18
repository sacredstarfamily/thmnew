import PayPalProvider from './context/paypal-provider'
import type { Metadata } from 'next'
import Link from "next/link";
import Image from "next/image";
import { cookies } from 'next/headers'
import { AuthService } from '@/lib/auth'
import { BrandMark } from "@/components/BrandMark";
import PayButton from "@/components/PayButton";

const title = 'Natural Path Holistic Wellness | themiracle.love'
const description = 'Explore Natural Path with Mira Vale. Discover botanical traditions, mindful daily rituals and practical self-care, or browse the wellness shop.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: '/', siteName: 'themiracle.love', type: 'website' },
  verification: { google: 'praEIlkEiUl7Bv9WUZ35DIHa6lk7r5mAXqeNoN1fDow' },
}

async function getCurrentUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth-token')?.value

  if (!token) return null

  const payload = AuthService.verifyToken(token)
  if (!payload) return null

  return AuthService.getUserById(payload.id)
}

export default async function Home() {
  const user = await getCurrentUser()

  return (
    <div className="min-h-screen bg-[#f7f2e8] bg-linear-to-br from-[#f7f2e8] via-[#f1e6cf] to-[#dce5d7] text-[#18372c]">
      <div className="relative overflow-hidden bg-[radial-gradient(circle_at_18%_8%,rgba(127,154,133,0.35),transparent_28%),radial-gradient(circle_at_86%_12%,rgba(230,200,117,0.18),transparent_24%),linear-gradient(135deg,#102f28_0%,#1d4a3d_52%,#12352d_100%)] text-[#f7f2e8]">
        <div className="pointer-events-none absolute -right-32 -top-40 h-136 w-136 rounded-full bg-[#c99a45]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-52 left-1/3 h-112 w-2xl rounded-full bg-[#7f9a85]/20 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-7 lg:px-10">
        <BrandMark compact inverted />
        <nav className="flex flex-wrap items-center justify-end gap-2 sm:gap-3 text-sm text-[#f7f2e8]">
          <Link href="/discover" className="px-2 py-2 font-medium transition hover:text-[#e6c875] sm:px-4">Discover</Link>
          <Link href="/shop" className="hidden px-4 py-2 font-medium transition hover:text-[#e6c875] sm:inline-flex">Shop</Link>
          {user ? (
            <Link href="/dashboard" className="rounded-full border border-[#f7f2e8]/30 px-5 py-2.5 font-medium transition hover:border-[#e6c875] hover:bg-[#e6c875] hover:text-[#163b31]">
              My account
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden px-4 py-2 font-medium transition hover:text-[#e6c875] sm:inline-flex">Sign in</Link>
              <Link href="/signup" className="rounded-full bg-[#e6c875] px-5 py-2.5 font-medium text-[#163b31] transition hover:bg-[#fff1a8]">
                Join us
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl gap-10 px-6 pb-20 pt-10 lg:grid-cols-[1fr_0.82fr] lg:px-10 lg:pb-28 lg:pt-16">
          <div className="flex flex-col justify-center">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.32em] text-[#e6c875]">Rooted in nature · Guided by care</p>
            <h1 className="max-w-3xl font-serif text-5xl leading-[0.95] tracking-[-0.04em] text-[#fffaf0] sm:text-7xl lg:text-[5.5rem]">
              Wellness,<br />beautifully natural.
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-[#dce5df] sm:text-lg">
              Thoughtfully selected remedies and everyday essentials for a more balanced, vibrant way of living.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/shop" className="rounded-full bg-[#f7f2e8] px-7 py-3.5 text-sm font-semibold text-[#163b31] transition hover:bg-[#e6c875]">
                Explore the collection
              </Link>
              <Link href="/discover" className="rounded-full border border-[#f7f2e8]/40 px-7 py-3.5 text-sm font-semibold text-[#f7f2e8] transition hover:border-[#e6c875] hover:text-[#e6c875]">Discover your nature</Link>
              {user && <span className="flex items-center px-2 text-sm text-[#dce5df]">Welcome back, {user.name || user.email.split('@')[0]}</span>}
            </div>
          </div>

          <div className="relative min-h-105 overflow-hidden rounded-4xl border border-white/15 bg-[#dbe2d4] shadow-[0_30px_70px_-40px_rgba(0,0,0,0.75)] sm:min-h-130">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,rgba(247,242,232,0.95),transparent_28%),linear-gradient(145deg,#b8c7ac,#eef0df)]" />
            <div className="absolute bottom-[-8%] left-1/2 h-[82%] w-[70%] -translate-x-1/2 rounded-t-full border border-white/50 bg-[#f3eddf]/80 backdrop-blur-sm" />
            <div className="absolute bottom-16 left-1/2 w-[58%] -translate-x-1/2 rounded-full bg-[#18372c]/10 p-8">
              <div className="aspect-4/5 rounded-[45%_45%_35%_35%] border border-[#18372c]/10 bg-linear-to-b from-[#fbf7ec] to-[#e3d7bd] shadow-2xl" />
            </div>
            <div className="absolute bottom-7 left-7 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#18372c] backdrop-blur-md">
              Daily rituals
            </div>
          </div>
      </section>
      </div>

      <main>

        <section className="border-y border-[#18372c]/10 bg-[#efe8d9]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[#18372c]/10 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10">
            {["Natural-first formulas", "Mindful ingredients", "Made for daily wellbeing"].map((value) => (
              <div key={value} className="py-6 text-center font-serif text-lg text-[#18372c]">{value}</div>
            ))}
          </div>
        </section>

        <section className="bg-[#f7f2e8] px-6 py-16 sm:py-24 lg:px-10">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
            <div className="mx-auto w-full max-w-md">
              <div className="relative overflow-hidden rounded-4xl bg-[#dbe2d4] p-3 shadow-[0_30px_70px_-42px_rgba(24,55,44,0.7)]">
                <Image
                  src="/mira-vale-instagram.png"
                  alt="Mira Vale"
                  width={156}
                  height={156}
                  className="aspect-4/5 w-full rounded-[1.55rem] object-cover"
                />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#a18857]">Meet your guide</p>
              <h2 className="mt-4 font-serif text-5xl leading-none tracking-[-0.04em] text-[#18372c] sm:text-6xl">
                Mira Vale
              </h2>
              <p className="mt-2 font-serif text-xl italic text-[#7f9a85]">Holistic Wellness Guide</p>
              <p className="mt-7 max-w-2xl text-base leading-8 text-[#50665e] sm:text-lg">
                Mira brings a warm, grounded approach to natural wellbeing—uniting botanical traditions,
                mindful daily rituals, and practical self-care. Her guiding belief is simple: true wellness
                begins when we listen to the body, honor our rhythms, and choose small acts of care consistently.
              </p>
              <p className="mt-4 max-w-2xl text-base leading-8 text-[#50665e] sm:text-lg">
                Through Natural Path, Mira curates thoughtful products and accessible guidance to help
                every person build a more balanced, nourishing way of living.
              </p>
              <Link
                href="https://www.instagram.com/mirrorhour.mira/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex rounded-full border border-[#18372c]/25 px-6 py-3 text-sm font-semibold text-[#18372c] transition hover:bg-[#18372c] hover:text-[#f7f2e8]"
              >
                Follow Mira on Instagram
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-[#18372c] px-6 py-16 text-[#f7f2e8] sm:py-20 lg:px-10">
          <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#d8c69c]">Give Love</p>
              <h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight tracking-[-0.03em] sm:text-5xl">
                Help by sending positive blessings to where it is needed most.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-7 text-[#dce5df]">
                Support us with a suggested gift of <strong className="text-white">$50</strong>.
                Every contribution helps provide essential food, clean water, shelter, and care.
              </p>
            </div>

            <div className="rounded-[1.75rem] bg-[#f7f2e8] p-6 text-[#18372c] shadow-2xl sm:p-8">
              <PayPalProvider>
                <PayButton cause="A Person in Need" suggestedAmount={50} />
              </PayPalProvider>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
