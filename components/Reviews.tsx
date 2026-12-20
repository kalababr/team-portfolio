'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { reviews, type Review, type Tone } from './reviewsData'

// card colours: background, text, and the little project tag
const TONES: Record<Tone, { card: string; tag: string; tape: string }> = {
  cream: { card: 'bg-paper-cream text-ink', tag: 'bg-brand-lime text-ink', tape: 'bg-brand-blue/70' },
  yellow: { card: 'bg-paper-yellow text-ink', tag: 'bg-white text-ink', tape: 'bg-paper-pink/90' },
  pink: { card: 'bg-paper-pink text-ink', tag: 'bg-white text-ink', tape: 'bg-paper-yellow/90' },
  white: { card: 'bg-white text-ink', tag: 'bg-brand-lime text-ink', tape: 'bg-brand-blue/70' },
  blue: { card: 'bg-brand-blue text-white', tag: 'bg-brand-lime text-ink', tape: 'bg-paper-yellow/90' },
  ink: { card: 'bg-ink text-white', tag: 'bg-brand-lime text-ink', tape: 'bg-brand-lime/90' },
}

// Dragging only makes sense with a mouse; on phones it would fight page scrolling.
const FINE_POINTER = '(hover: hover) and (pointer: fine)'
function subscribe(onChange: () => void) {
  const m = window.matchMedia(FINE_POINTER)
  m.addEventListener('change', onChange)
  return () => m.removeEventListener('change', onChange)
}
const useCanDrag = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false,
  )

function Star({ className = '', size = 120 }: { className?: string; size?: number }) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 28 : 50
    const a = (Math.PI * 2 * i) / 24
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <polygon points={points} fill="#0245EC" />
    </svg>
  )
}

const TICKER = ['Kind words', 'Notes from clients', 'Honest feedback', 'Pinned with care']

function Ticker() {
  const reduce = useReducedMotion()
  return (
    <div className="relative z-10 -mx-4 rotate-1 overflow-hidden border-y-2 border-ink bg-ink py-3" aria-hidden="true">
      <motion.div
        className="flex w-max font-display text-2xl text-brand-lime md:text-4xl"
        animate={reduce ? undefined : { x: ['-50%', '0%'] }}
        transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
      >
        {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
          <span key={i} className="mr-10 flex items-center gap-10 whitespace-nowrap">
            {t}
            <span>✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}

function Note({
  review,
  index,
  canDrag,
  wall,
  top,
  onGrab,
}: {
  review: Review
  index: number
  canDrag: boolean
  wall: React.RefObject<HTMLDivElement | null>
  top: string | null
  onGrab: (id: string) => void
}) {
  const t = TONES[review.tone]
  return (
    <div className={review.offset}>
      <motion.article
        className={`relative rounded-lg border-2 border-ink p-5 pt-8 shadow-[6px_6px_0_0_#000] ${t.card} ${canDrag ? 'cursor-grab active:cursor-grabbing' : ''}`}
        style={{ zIndex: top === review.id ? 30 : 1 }}
        initial={{ opacity: 0, y: 70, scale: 0.85, rotate: review.rotate - 8 }}
        whileInView={{ opacity: 1, y: 0, scale: 1, rotate: review.rotate }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ type: 'spring', stiffness: 140, damping: 14, delay: (index % 3) * 0.1 }}
        whileHover={{ rotate: 0, scale: 1.04, y: -6 }}
        drag={canDrag}
        dragConstraints={wall}
        dragElastic={0.12}
        dragMomentum={false}
        whileDrag={{ scale: 1.07, rotate: review.rotate * 1.8 }}
        onDragStart={() => onGrab(review.id)}
      >
        {/* strip of tape */}
        <span
          aria-hidden="true"
          className={`absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-3 border border-black/10 ${t.tape}`}
        />
        <div className="flex items-center justify-between">
          <span className="text-xl tracking-[0.15em]" role="img" aria-label={`${review.stars} out of 5 stars`}>
            {'★'.repeat(review.stars)}
            <span className="opacity-30">{'★'.repeat(5 - review.stars)}</span>
          </span>
        </div>
        <p className="mt-3 select-none font-note text-[21px] leading-snug">“{review.quote}”</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-title text-xl leading-none">{review.name}</span>
          <span
            className={`rounded-full border-2 border-ink px-2.5 py-0.5 font-body text-[10px] uppercase tracking-[0.2em] ${t.tag}`}
          >
            {review.project}
          </span>
        </div>
      </motion.article>
    </div>
  )
}

export default function Reviews() {
  const canDrag = useCanDrag()
  const reduce = useReducedMotion()
  const wallRef = useRef<HTMLDivElement>(null)
  const [top, setTop] = useState<string | null>(null)

  return (
    <section
      id="reviews"
      className="relative overflow-x-clip bg-brand-lime pb-28 text-ink"
      style={{
        backgroundImage: 'radial-gradient(oklch(0 0 0 / 0.16) 1.5px, transparent 1.5px)',
        backgroundSize: '28px 28px',
      }}
    >
      <div className="pt-6">
        <Ticker />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pt-16 md:px-8 md:pt-24">
        {/* heading */}
        <div className="relative">
          <h2 className="font-display text-[clamp(3.5rem,10vw,8.5rem)] leading-[0.9]">
            Kind
            <br />
            <span className="inline-block -rotate-2 rounded-2xl bg-ink px-4 pb-2 pt-1 text-brand-lime">words.</span>
          </h2>
          <p className="mt-5 max-w-md font-note text-2xl leading-snug">
            Notes pinned up by the people we have built things for.
          </p>
          <motion.div
            className="pointer-events-none absolute -top-4 right-0 hidden sm:block md:right-10"
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          >
            <Star size={170} />
          </motion.div>
          <div className="pointer-events-none absolute right-0 top-2 hidden rotate-6 sm:block md:right-10 md:top-10">
            <span className="block w-[170px] text-center font-display text-3xl leading-none text-white">
              ★
              <span className="mt-1 block font-body text-[9px] uppercase tracking-[0.2em]">client notes</span>
            </span>
          </div>
        </div>

        {canDrag && (
          <p className="mt-10 inline-block rotate-[-1deg] rounded-full border-2 border-ink bg-white px-4 py-1.5 font-body text-[11px] uppercase tracking-[0.2em]">
            Psst. Drag the notes around ✦
          </p>
        )}

        {/* the wall */}
        <div
          ref={wallRef}
          className="mt-10 grid gap-x-10 gap-y-14 pb-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {reviews.map((r, i) => (
            <Note key={r.id} review={r} index={i} canDrag={canDrag} wall={wallRef} top={top} onGrab={setTop} />
          ))}

          {/* an empty note that invites the next client */}
          <div className="lg:mt-6">
            <motion.a
              href="#contact"
              className="group flex min-h-[220px] flex-col items-center justify-center rounded-lg border-2 border-dashed border-ink p-6 text-center"
              initial={{ opacity: 0, y: 60, rotate: 4 }}
              whileInView={{ opacity: 1, y: 0, rotate: 2 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 140, damping: 14, delay: 0.2 }}
              whileHover={{ rotate: 0, scale: 1.04 }}
            >
              <span className="font-display text-6xl leading-none transition-transform group-hover:rotate-90">+</span>
              <span className="mt-3 font-title text-2xl leading-tight">Your note could be next</span>
              <span className="mt-4 rounded-full border-2 border-ink bg-ink px-4 py-1.5 font-body text-[11px] uppercase tracking-[0.2em] text-brand-lime">
                Start a project
              </span>
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  )
}