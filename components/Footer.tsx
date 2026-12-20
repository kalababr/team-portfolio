'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { FaTelegram } from 'react-icons/fa6'
import { SiUpwork } from 'react-icons/si'
import { LuArrowUp, LuArrowUpRight, LuCheck, LuCopy, LuMail } from 'react-icons/lu'
import { CONTACT } from './contactConfig'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const TICKER = [
  'Your idea is next',
  'Websites',
  'Web apps',
  'Mobile apps',
  'UI/UX design',
  'Backend & APIs',
]

const LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
]

const LINK =
  'group/link inline-flex items-center gap-2 font-title text-[19px] leading-none text-paper transition-colors hover:text-brand-lime focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime md:text-[21px]'

function Star({ size = 76 }: { size?: number }) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 28 : 50
    const a = (Math.PI * 2 * i) / 24
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <polygon points={points} fill="#D9FF3A" />
    </svg>
  )
}

/* ---------- seam ticker ---------- */

function Ticker() {
  const reduce = useReducedMotion()
  const items = [...TICKER, ...TICKER, ...TICKER]

  return (
    <div
      aria-hidden="true"
      className="relative z-20 -mx-3 -mt-7 -rotate-[1.4deg] border-y-2 border-ink bg-brand-lime py-3 text-ink md:-mt-8"
    >
      <div className="overflow-hidden">
        <motion.div
          className="flex w-max items-center font-display text-2xl leading-none md:text-[2.15rem]"
          animate={reduce ? undefined : { x: ['0%', '-33.333%'] }}
          transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
        >
          {items.map((t, i) => (
            <span key={i} className="flex items-center whitespace-nowrap">
              <span className="px-5 md:px-8">{t}</span>
              <span className="text-ink/60">✦</span>
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

/* ---------- sticky note ---------- */

function OpenNote() {
  return (
    <div className="relative min-w-0 max-w-[240px] flex-1 -rotate-2 rounded-2xl border-2 border-ink bg-paper-cream p-3.5 pt-6 text-ink shadow-[5px_5px_0_0_#0245EC] sm:p-4 sm:pt-7">
      <span
        aria-hidden="true"
        className="absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 border border-black/10 bg-brand-lime/90 sm:h-6 sm:w-20"
      />
      <p className="flex items-center gap-2 font-body text-[9px] font-medium uppercase tracking-[0.2em] text-ink/65 sm:text-[10px] sm:tracking-[0.22em]">
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-blue opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-blue" />
        </span>
        Open for projects
      </p>
      <p className="mt-2.5 font-title text-xl leading-[1.05] sm:text-2xl">Have a rough idea?</p>
      <p className="mt-2 font-note text-base leading-snug text-ink/75 sm:text-[18px]">
        Send a note. We&apos;ll reply with honest next steps.
      </p>
    </div>
  )
}

/* ---------- rubber-stamp back to top ---------- */

function BackToTop() {
  const reduce = useReducedMotion()

  const top = () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <motion.button
      type="button"
      onClick={top}
      aria-label="Back to top"
      whileHover={reduce ? undefined : { rotate: -7, scale: 1.04 }}
      whileTap={reduce ? undefined : { scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 280, damping: 16 }}
      className="group relative grid h-[128px] w-[128px] shrink-0 place-items-center rounded-full border-2 border-brand-lime bg-brand-blue text-paper shadow-[5px_5px_0_0_#D9FF3A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime md:h-[168px] md:w-[168px] md:shadow-[6px_6px_0_0_#D9FF3A]"
    >
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
      >
        <defs>
          <path
            id="footer-top-ring"
            d="M 100,100 m -76,0 a 76,76 0 1,1 152,0 a 76,76 0 1,1 -152,0"
          />
        </defs>
        <text
          className="fill-paper font-body uppercase"
          style={{ fontSize: '11.5px', letterSpacing: '4.2px', fontWeight: 500 }}
        >
          <textPath href="#footer-top-ring">BACK TO TOP ✦ BACK TO TOP ✦ BACK TO TOP ✦</textPath>
        </text>
      </motion.svg>

      <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-brand-lime text-ink transition-colors duration-300 group-hover:bg-paper md:h-16 md:w-16">
        <LuArrowUp
          size={24}
          strokeWidth={2.4}
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:-translate-y-1"
        />
      </span>
    </motion.button>
  )
}

/* ---------- copy email pill ---------- */

function CopyEmail() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email)
      setCopied(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${CONTACT.email}`
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy email address, ${CONTACT.email}`}
      className="inline-flex min-w-[186px] items-center justify-center gap-2.5 rounded-full border-2 border-white/25 bg-white/[0.06] px-5 py-3.5 font-title text-lg leading-none text-paper transition-colors hover:border-brand-lime hover:text-brand-lime focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime"
    >
      {copied ? (
        <LuCheck size={18} aria-hidden="true" className="text-brand-lime" />
      ) : (
        <LuCopy size={17} aria-hidden="true" />
      )}
      <span aria-live="polite" className="break-all">
        {copied ? 'Copied!' : CONTACT.email}
      </span>
    </button>
  )
}

/* ---------- giant hoverable wordmark ---------- */

function Wordmark() {
  const reduce = useReducedMotion()
  const name = CONTACT.teamName

  return (
    <motion.h2
      aria-label={name}
      initial={reduce ? false : { opacity: 0, y: 46 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="break-words text-center font-display text-[clamp(3.2rem,15vw,14rem)] leading-[0.86] tracking-[-0.02em] text-paper lg:text-left"
    >
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {[...name].map((ch, i) =>
          ch === ' ' ? (
            <span key={i} className="inline-block w-[0.28em]" />
          ) : (
            <motion.span
              key={i}
              className="inline-block cursor-default transition-colors duration-200 hover:text-brand-lime"
              whileHover={
                reduce
                  ? undefined
                  : { y: -16, rotate: i % 2 ? 4 : -4, transition: { type: 'spring', stiffness: 320, damping: 14 } }
              }
            >
              {ch}
            </motion.span>
          ),
        )}
      </span>
    </motion.h2>
  )
}

/* ---------- footer ---------- */

export default function Footer() {
  const reduce = useReducedMotion()

  return (
    <footer className="relative overflow-x-clip bg-ink text-paper">
      <Ticker />

      <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-20 md:px-10 md:pb-16 md:pt-40">
        {/* faint dot-grid texture, fading out down the page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage: 'radial-gradient(oklch(1 0 0 / 0.13) 1.5px, transparent 1.5px)',
            backgroundSize: '28px 28px',
            maskImage: 'linear-gradient(to bottom, black, transparent 72%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 72%)',
          }}
        />

        <div className="relative grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          {/* left: the sign-off */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/20 px-4 py-1.5 font-body text-[10px] uppercase tracking-[0.25em] text-white/70">
              <span className="h-2 w-2 rounded-full bg-brand-lime" aria-hidden="true" />
              End of the file · Your turn
            </p>

            <h2 className="mt-5 font-display text-[clamp(3.1rem,5.6vw,5.5rem)] leading-[0.92] text-paper">
              The next file
              <br />
              is <span className="text-brand-lime">yours.</span>
            </h2>

            <p className="mt-5 max-w-md font-note text-[22px] leading-snug text-white/75 md:text-2xl">
              You&apos;ve seen the work, met the people and read the notes. The next case file could have your
              name on it.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-full bg-brand-lime px-6 py-3.5 font-title text-xl leading-none text-ink shadow-[4px_4px_0_0_#0245EC] transition-transform hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#0245EC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime"
              >
                Start a project
                <LuArrowUpRight size={19} strokeWidth={2.2} aria-hidden="true" />
              </a>
              <CopyEmail />
            </div>
          </motion.div>

          {/* right: note + seal + directory */}
          <div className="flex flex-col gap-10">
            <div className="grid gap-8 border-t border-white/15 pt-7 sm:grid-cols-2 sm:gap-10">
              <nav aria-label="Footer">
                <h3 className="font-body text-[10px] font-medium uppercase tracking-[0.3em] text-white/45">
                  File index
                </h3>
                <ul className="mt-4 space-y-3">
                  {LINKS.map((l, i) => (
                    <li key={l.href}>
                      <a href={l.href} className={LINK}>
                        <span className="font-body text-[10px] tracking-[0.15em] text-white/35 transition-colors group-hover/link:text-brand-lime">
                          0{i + 1}
                        </span>
                        <span className="relative">
                          {l.label}
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-0.5 left-0 h-[2px] w-0 bg-brand-lime transition-all duration-300 group-hover/link:w-full"
                          />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div>
                <h3 className="font-body text-[10px] font-medium uppercase tracking-[0.3em] text-white/45">
                  Say hello
                </h3>
                <ul className="mt-4 space-y-3">
                  <li>
                    <a href={`mailto:${CONTACT.email}`} className={LINK}>
                      <LuMail size={17} aria-hidden="true" className="shrink-0 text-brand-lime" />
                      <span className="break-all text-[17px] md:text-[19px]">{CONTACT.email}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={CONTACT.telegram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={LINK}
                    >
                      <FaTelegram size={17} aria-hidden="true" className="shrink-0 text-brand-lime" />
                      Telegram
                      <LuArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="opacity-50 transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:opacity-100"
                      />
                    </a>
                  </li>
                  <li>
                    <a href={CONTACT.upwork} target="_blank" rel="noopener noreferrer" className={LINK}>
                      <SiUpwork size={16} aria-hidden="true" className="shrink-0 text-brand-lime" />
                      Upwork
                      <LuArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="opacity-50 transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:opacity-100"
                      />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex items-start justify-between gap-4 sm:gap-6">
              <OpenNote />
              <BackToTop />
            </div>
          </div>
        </div>

        {/* giant team name */}
        <div className="relative mt-24 md:mt-40">
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -top-9 right-0 hidden lg:block"
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
          >
            <Star size={72} />
          </motion.div>

          <div className="pb-2">
            <Wordmark />
          </div>

          <div className="mt-6 flex flex-col gap-4 border-t-2 border-dashed border-white/20 pt-7 font-body text-[10px] uppercase tracking-[0.22em] text-white/55 md:flex-row md:items-center md:justify-between">
            <span>
              © 2026 {CONTACT.teamName}. All case files accounted for.
            </span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              Driven by curiosity
              <span aria-hidden="true" className="text-brand-lime">
                ✦
              </span>
              Built with Next.js
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
