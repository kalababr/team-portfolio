'use client'

import { useId, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import type { IconType } from 'react-icons'
import {
  LuArrowDown,
  LuArrowUpRight,
  LuGlobe,
  LuLayoutDashboard,
  LuSmartphone,
  LuSparkles,
} from 'react-icons/lu'
import Marquee from './Marquee'
import { people } from './aboutData'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/* ---------- the brief tabs ---------- */

type Brief = {
  id: string
  label: string
  code: string
  Icon: IconType
  bg: string
  title: string
  blurb: string
  tags: string[]
}

const BRIEFS: Brief[] = [
  {
    id: 'website',
    label: 'Website',
    code: '01',
    Icon: LuGlobe,
    bg: '#D9FF3A',
    title: 'A site that feels like you.',
    blurb: 'Fast, expressive websites that make the right people stop scrolling and say hello.',
    tags: ['Landing pages', 'Portfolios', 'Business sites'],
  },
  {
    id: 'webapp',
    label: 'Web app',
    code: '02',
    Icon: LuLayoutDashboard,
    bg: 'var(--paper-pink)',
    title: 'Tools people actually enjoy.',
    blurb: 'Dashboards, portals and booking flows that turn messy work into a few calm clicks.',
    tags: ['Dashboards', 'Booking flows', 'Client portals'],
  },
  {
    id: 'mobile',
    label: 'Mobile app',
    code: '03',
    Icon: LuSmartphone,
    bg: 'var(--folder-yellow)',
    title: 'In both pockets.',
    blurb: 'Smooth iOS and Android apps from one codebase, built to feel at home on every phone.',
    tags: ['iOS + Android', 'App stores', 'Offline-ready'],
  },
  {
    id: 'unsure',
    label: 'Not sure yet',
    code: '??',
    Icon: LuSparkles,
    bg: '#FFFFFF',
    title: 'Our favourite kind.',
    blurb: "Bring the napkin sketch or the half-formed thought. We'll help you shape what to build first.",
    tags: ['Discovery', 'Prototyping', 'Honest advice'],
  },
]

/* ---------- little lime star ---------- */

function Star({ size = 190 }: { size?: number }) {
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

/* ---------- interactive brief card ---------- */

function BriefCard() {
  const reduce = useReducedMotion()
  const baseId = useId()
  const [activeId, setActiveId] = useState(BRIEFS[0].id)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const onTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = BRIEFS.length - 1
    let next: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = index === last ? 0 : index + 1
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = index === 0 ? last : index - 1
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = last
    if (next === null) return
    e.preventDefault()
    setActiveId(BRIEFS[next].id)
    tabRefs.current[next]?.focus()
  }

  return (
    <motion.div
      className="relative mx-auto mt-8 w-full max-w-[470px] justify-self-center pb-4 lg:mt-0 lg:justify-self-end"
      initial={reduce ? false : { opacity: 0, y: 40, rotate: 2.2, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      transition={
        reduce ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 16, delay: 0.32 }
      }
    >
      {/* paper sheets peeking out behind the card */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -translate-x-1.5 translate-y-1.5 -rotate-[1.6deg] rounded-[26px] border-2 border-ink bg-brand-lime"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-2.5 translate-y-3 rotate-[2.2deg] rounded-[26px] border-2 border-ink bg-paper-pink"
      />

      {/* folder tab */}
      <div className="absolute -top-[38px] left-7 z-20 flex h-[40px] items-center gap-2 rounded-t-[14px] border-2 border-b-0 border-ink bg-brand-lime px-4 font-title text-[17px] leading-none text-ink">
        <span className="font-body text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/55">
          Case 00
        </span>
        The brief
      </div>

      {/* the paper card */}
      <div className="relative rounded-[26px] border-2 border-ink bg-paper-cream p-5 pt-7 text-ink shadow-[9px_9px_0_0_#000] md:p-7 md:pt-8">
        {/* strip of tape */}
        <span
          aria-hidden="true"
          className="absolute -top-3 right-8 h-6 w-20 rotate-3 border border-black/10 bg-paper-yellow/90"
        />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-body text-[10px] font-medium uppercase tracking-[0.25em] text-ink/55">
              A quick brief
            </p>
            <h2 className="mt-1.5 font-title text-[26px] leading-none md:text-[28px]">
              What are we building?
            </h2>
          </div>
          <span className="stamp mt-2 inline-block shrink-0 -rotate-6 rounded-md border-2 border-stamp px-2.5 py-1 font-title text-sm uppercase tracking-[0.15em] text-stamp">
            Open
          </span>
        </div>

        {/* tabs */}
        <div
          role="tablist"
          aria-label="Choose a project type"
          className="mt-5 grid grid-cols-2 gap-2"
        >
          {BRIEFS.map((b, i) => {
            const selected = b.id === activeId
            return (
              <button
                key={b.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${b.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${b.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(b.id)}
                onKeyDown={(e) => onTabKeyDown(e, i)}
                style={selected ? { backgroundColor: b.bg } : undefined}
                className={`flex min-h-[46px] items-center gap-2 rounded-full border-2 border-ink px-3.5 py-2 text-left font-title text-base leading-none transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue active:translate-y-px ${
                  selected
                    ? 'text-ink shadow-[3px_3px_0_0_#000]'
                    : 'bg-white/55 text-ink/65 hover:bg-white hover:text-ink'
                }`}
              >
                <b.Icon size={16} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
                <span>{b.label}</span>
              </button>
            )
          })}
        </div>

        {/* panels, stacked in one grid cell so the card never jumps height */}
        <div className="mt-4 grid">
          {BRIEFS.map((b) => {
            const active = b.id === activeId
            return (
              <motion.div
                key={b.id}
                role="tabpanel"
                id={`${baseId}-panel-${b.id}`}
                aria-labelledby={`${baseId}-tab-${b.id}`}
                aria-hidden={!active}
                inert={!active}
                initial={false}
                animate={{
                  opacity: active ? 1 : 0,
                  y: reduce ? 0 : active ? 0 : 10,
                  scale: reduce ? 1 : active ? 1 : 0.985,
                }}
                transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                style={{ backgroundColor: b.bg }}
                className={`relative [grid-area:1/1] overflow-hidden rounded-[20px] border-2 border-ink p-5 text-ink md:p-6 ${
                  active ? 'z-10' : 'pointer-events-none z-0'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-7 -right-1 select-none font-display text-[112px] leading-none text-ink/10"
                >
                  {b.code}
                </span>

                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-ink/60">
                      Brief {b.code} · {b.label}
                    </span>
                    <span aria-hidden="true" className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-ink/75" />
                      <span className="h-2 w-2 rounded-full bg-ink/40" />
                      <span className="h-2 w-2 rounded-full bg-ink/20" />
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-title text-[28px] leading-[1.04] md:text-[32px]">
                    {b.title}
                  </h3>
                  <p className="mt-2.5 max-w-[36ch] font-note text-[19px] leading-snug text-ink/80 md:text-[21px]">
                    {b.blurb}
                  </p>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {b.tags.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border-2 border-ink bg-white/80 px-3 py-1 font-body text-[10px] font-medium uppercase tracking-[0.12em] text-ink"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* footer note */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-dashed border-ink/25 pt-4">
          <p className="font-note text-[19px] leading-none text-ink/70">
            Pick a tab. We&apos;ll take it from there.
          </p>
          <span className="hidden shrink-0 items-center gap-1.5 font-body text-[9px] font-semibold uppercase tracking-[0.2em] text-ink/50 sm:flex">
            <span className="h-2 w-2 rounded-full bg-brand-blue" aria-hidden="true" />
            Open for projects
          </span>
        </div>
      </div>
    </motion.div>
  )
}

/* ---------- hero ---------- */

export default function Hero() {
  const reduce = useReducedMotion()

  const line = (delay: number) => ({
    initial: reduce ? false : { y: '105%' },
    animate: { y: '0%' },
    transition: reduce ? { duration: 0 } : { duration: 0.7, ease: EASE, delay },
  })

  return (
    <section className="relative min-h-[100svh] overflow-x-clip bg-brand-blue text-white">
      {/* dot grid, fading toward the centre */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-30 [background-image:radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:28px_28px] [-webkit-mask-image:radial-gradient(ellipse_at_center,transparent_18%,black_82%)] [mask-image:radial-gradient(ellipse_at_center,transparent_18%,black_82%)]"
      />

      {/* faint rings peeking in from the corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-28 z-0 hidden h-[440px] w-[440px] rounded-full border-[3px] border-white/15 md:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 z-0 hidden h-[250px] w-[250px] rounded-full border-[3px] border-dashed border-brand-lime/60 md:block"
      />

      {/* the lime star sticker behind the brief card */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute right-[2%] top-[10.5rem] z-0 hidden lg:block"
        initial={reduce ? false : { opacity: 0, scale: 0.5, rotate: -40 }}
        animate={{ opacity: 1, scale: 1, rotate: 12 }}
        transition={
          reduce ? { duration: 0 } : { type: 'spring', stiffness: 110, damping: 13, delay: 0.25 }
        }
      >
        <Star size={190} />
      </motion.div>

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col px-5 pb-28 pt-24 md:px-10 md:pb-32 md:pt-28">
        {/* top line */}
        <div className="flex items-center justify-end gap-4">
          <p className="hidden font-body text-[10px] font-medium uppercase tracking-[0.3em] text-white/60 md:block">
            Case file 00 — The studio
          </p>
        </div>

        <div className="grid flex-1 items-center gap-16 pt-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12 lg:pt-4">
          {/* left: the pitch */}
          <div className="max-w-[40rem]">
            <h1 className="font-display text-[clamp(3.1rem,8.2vw,8.25rem)] leading-[0.9] tracking-[-0.01em]">
              <span className="block overflow-hidden pb-[0.03em]">
                <motion.span className="block" {...line(0.1)}>
                  Good ideas,
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.03em]">
                <motion.span
                  className="block text-transparent [-webkit-text-stroke:2px_#fff] md:[-webkit-text-stroke:2.5px_#fff]"
                  {...line(0.18)}
                >
                  built
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.12em]">
                <motion.span className="relative inline-block text-brand-lime" {...line(0.26)}>
                  properly.
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 22"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-[0.04em] left-0 h-[0.15em] w-full overflow-visible"
                  >
                    <motion.path
                      d="M5 13 C 55 2, 112 20, 178 9 C 220 2, 262 14, 295 7"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      initial={reduce ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EASE, delay: 0.8 }}
                    />
                  </svg>
                </motion.span>
              </span>
            </h1>

            <p className="mt-5 max-w-[29rem] font-note text-[22px] leading-snug text-white/90 md:text-2xl">
              We&apos;re a small team of developers turning fuzzy ideas into fast, friendly websites
              and apps — no agency theatre.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href="#contact"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-2 border-ink bg-brand-lime px-6 py-3.5 font-title text-xl leading-none text-ink shadow-[4px_4px_0_0_#000] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime active:translate-y-0 active:shadow-[2px_2px_0_0_#000]"
              >
                Start a project
                <LuArrowUpRight size={19} strokeWidth={2.2} aria-hidden="true" />
              </a>
              <a
                href="#work"
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border-2 border-ink bg-paper px-6 py-3.5 font-title text-xl leading-none text-ink shadow-[4px_4px_0_0_#000] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime active:translate-y-0 active:shadow-[2px_2px_0_0_#000]"
              >
                See our work
                <LuArrowDown size={19} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </div>

            <div className="mt-7 flex items-center gap-3">
              <div className="flex -space-x-2" aria-hidden="true">
                {people.slice(0, 3).map((p) => (
                  <Image
                    key={p.id}
                    src={p.image}
                    alt=""
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full border-2 border-ink bg-paper object-cover"
                  />
                ))}
              </div>
              <p className="font-body text-[10px] font-medium uppercase tracking-[0.2em] text-white/80">
                {people.length} developers · zero hand-offs
              </p>
            </div>
          </div>

          {/* right: the interactive brief */}
          <BriefCard />
        </div>
      </div>

      <Marquee />
    </section>
  )
}
