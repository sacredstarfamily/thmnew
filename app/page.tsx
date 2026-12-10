import Link from "next/link";
import Image from "next/image";
import { cookies } from 'next/headers'
import { AuthService } from '@/lib/auth'
import { BrandMark } from "@/components/BrandMark";
import PayButton from "@/components/PayButton";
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
    <div className="min-h-screen bg-[#f7f2e8] text-[#18372c]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 lg:px-10">
        <BrandMark compact />
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/shop" className="hidden px-4 py-2 font-medium sm:inline-flex">Shop</Link>
          {user ? (
            <Link href="/dashboard" className="rounded-full border border-[#18372c]/20 px-5 py-2.5 font-medium transition hover:bg-[#18372c] hover:text-[#f7f2e8]">
              My account
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden px-4 py-2 font-medium sm:inline-flex">Sign in</Link>
              <Link href="/signup" className="rounded-full bg-[#18372c] px-5 py-2.5 font-medium text-[#f7f2e8] transition hover:bg-[#274e40]">
                Join us
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl gap-10 px-6 pb-16 pt-10 lg:grid-cols-[1fr_0.82fr] lg:px-10 lg:pb-24 lg:pt-16">
          <div className="flex flex-col justify-center">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.32em] text-[#a18857]">Rooted in nature · Guided by care</p>
            <h1 className="max-w-3xl font-serif text-5xl leading-[0.95] tracking-[-0.04em] sm:text-7xl lg:text-[5.5rem]">
              Wellness,<br />beautifully natural.
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-[#50665e] sm:text-lg">
              Thoughtfully selected remedies and everyday essentials for a more balanced, vibrant way of living.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/shop" className="rounded-full bg-[#18372c] px-7 py-3.5 text-sm font-semibold text-[#f7f2e8] transition hover:bg-[#274e40]">
                Explore the collection
              </Link>
              {user && <span className="flex items-center px-2 text-sm text-[#50665e]">Welcome back, {user.name || user.email.split('@')[0]}</span>}
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] bg-[#dbe2d4] shadow-[0_30px_70px_-40px_rgba(24,55,44,0.55)] sm:min-h-[520px]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,rgba(247,242,232,0.95),transparent_28%),linear-gradient(145deg,#b8c7ac,#eef0df)]" />
            <div className="absolute bottom-[-8%] left-1/2 h-[82%] w-[70%] -translate-x-1/2 rounded-t-full border border-white/50 bg-[#f3eddf]/80 backdrop-blur-sm" />
            <div className="absolute bottom-16 left-1/2 w-[58%] -translate-x-1/2 rounded-full bg-[#18372c]/10 p-8">
              <div className="aspect-[4/5] rounded-[45%_45%_35%_35%] border border-[#18372c]/10 bg-gradient-to-b from-[#fbf7ec] to-[#e3d7bd] shadow-2xl" />
            </div>
            <div className="absolute bottom-7 left-7 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#18372c] backdrop-blur-md">
              Daily rituals
            </div>
          </div>
        </section>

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
              <div className="relative overflow-hidden rounded-[2rem] bg-[#dbe2d4] p-3 shadow-[0_30px_70px_-42px_rgba(24,55,44,0.7)]">
                <Image
                  src="/mira-vale-instagram.png"
                  alt="Mira Vale"
                  width={156}
                  height={156}
                  className="aspect-[4/5] w-full rounded-[1.55rem] object-cover"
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
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#d8c69c]">Community care</p>
              <h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight tracking-[-0.03em] sm:text-5xl">
                Help bring relief where it is needed most.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-7 text-[#dce5df]">
                Support humanitarian aid with a suggested gift of <strong className="text-white">$50</strong>.
                Every contribution helps provide essential food, clean water, shelter, and care.
              </p>
            </div>

            <div className="rounded-[1.75rem] bg-[#f7f2e8] p-6 text-[#18372c] shadow-2xl sm:p-8">
              <PayButton
                cause="Humanitarian Aid"
                suggestedAmount={50}
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}