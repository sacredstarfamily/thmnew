import Link from 'next/link'

interface BrandMarkProps {
  compact?: boolean
  href?: string
  inverted?: boolean
}

export function BrandMark({
  compact = false,
  href = '/',
  inverted = false,
}: BrandMarkProps) {
  return (
    <Link
      href={href}
      aria-label="themiracle.love - Natural Path Holistic Health"
      className="group inline-flex shrink-0 flex-col items-center leading-none"
    >
      <span
        className={`block w-max shrink-0 whitespace-nowrap pb-[0.04em] pl-[0.04em] pr-[0.22em] bg-[linear-gradient(120deg,#a97c32_0%,#e6c875_35%,#fff1a8_50%,#c99a45_72%,#816020_100%)] bg-clip-text font-['Brush_Script_MT','Segoe_Script',cursive] italic leading-[1.12] tracking-[-0.055em] text-transparent drop-shadow-[0_1px_0_rgba(81,55,13,0.18)] ${
          compact ? 'text-3xl sm:text-[2.15rem]' : 'text-5xl sm:text-6xl'
        } ${inverted ? 'brightness-125' : ''}`}
      >
        themiracle.love
      </span>
      <span
        className={`mt-1.5 border-t border-[#c99a45]/55 px-3 pt-1.5 font-sans text-[7px] font-semibold uppercase tracking-[0.32em] sm:text-[8px] ${
          inverted ? 'text-[#d8c69c]' : 'text-[#a18857]'
        }`}
      >
        Natural Path Holistic Health
      </span>
    </Link>
  )
}
