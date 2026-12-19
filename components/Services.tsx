'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { SERVICES, type Service } from './servicesData'

const EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1]

const LIME = '#D9FF3A'
const FACE = '#1B55FF'
const FACE_STROKE = '#08124f'
const SIDE_STROKE = '#040c30'
const SIDE_DARK = '#05103F'

/* ---------- The staircase, traced from the poster ---------- */

type Pt = [number, number]

// One shared drawing space. All four slabs are drawn inside it,
// so they line up and overlap exactly like the poster.
const VB = { x: 95, y: 0, w: 700, h: 900 }

type SlabDef = {
  face: Pt[] // the light front face (the one with the text)
  depth: Pt // how far the slab is extruded (down and a little right)
  side: string // colour of the dark thickness
  text: { x: number; y: number; r: number; len: number; max: number }
  anchor: Pt // where the leader line starts
  card: 'left' | 'right' // which side the description box opens on
  cardTop: number // % of the stage height
}

const SLABS: SlabDef[] = [
  {
    face: [[132, 184], [463, 31], [464, 105], [112, 265]],
    depth: [46, 62],
    side: '#0A1450',
    text: { x: 295, y: 128, r: -24.6, len: 290, max: 64 },
    anchor: [122, 226],
    card: 'left',
    cardTop: 46,
  },
  {
    face: [[217, 256], [464, 77], [558, 108], [240, 338]],
    depth: [29, 66],
    side: '#0A1450',
    text: { x: 372, y: 207, r: -35, len: 310, max: 58 },
    anchor: [545, 112],
    card: 'right',
    cardTop: 4,
  },
  {
    face: [[190, 358], [652, 162], [652, 259], [175, 477]],
    depth: [32, 85],
    side: '#0A1450',
    text: { x: 410, y: 312, r: -26.4, len: 420, max: 92 },
    anchor: [182, 418],
    card: 'left',
    cardTop: 48,
  },
  {
    face: [[105, 625], [690, 256], [690, 438], [148, 768]],
    depth: [50, 140],
    side: '#141B6B',
    text: { x: 425, y: 488, r: -31.9, len: 585, max: 128 },
    anchor: [680, 345],
    card: 'right',
    cardTop: 28,
  },
]

// convex hull of the face plus the face moved by `depth` = the visible thickness
function hull(points: Pt[]): Pt[] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o: Pt, a: Pt, b: Pt) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lower: Pt[] = []
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop()
    lower.push(p)
  }
  const upper: Pt[] = []
  for (const p of [...pts].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop()
    upper.push(p)
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)]
}

const toPoints = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ')

const SHAPES = SLABS.map((s) => ({
  face: toPoints(s.face),
  side: toPoints(
    hull([...s.face, ...s.face.map(([x, y]) => [x + s.depth[0], y + s.depth[1]] as Pt)]),
  ),
}))

// slabs drop one after another
const dropVariants = {
  hidden: { y: -900, opacity: 0, rotate: -5 },
  show: (i: number) => ({
    y: 0,
    opacity: 1,
    rotate: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 92,
      damping: 14,
      mass: 0.9,
      delay: i * 0.22,
    },
  }),
}

function useIsMobile(breakpoint = 1180) {
  const [mobile, setMobile] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`)
    const update = () => setMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [breakpoint])
  return mobile
}

function StageBackdrop() {
  return (
    <>
      {/* subtle line texture + glow, inspired by the poster background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(115deg, transparent 0 27px, rgba(255,255,255,0.55) 27px 28px), radial-gradient(circle at 82% 18%, rgba(255,255,255,0.35), transparent 42%)',
          maskImage: 'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.55) 65%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, black 0%, rgba(0,0,0,0.55) 65%, transparent 100%)',
        }}
      />
      {/* dark navy corner like the lower part of the poster */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 h-[62%] w-[62%] bg-[#060F45]/65"
        style={{ clipPath: 'polygon(42% 100%, 100% 100%, 100% 0)' }}
      />
    </>
  )
}

/* ---------- One slab (face + thickness + text) ---------- */

function Slab({
  index,
  service,
  active,
  inView,
  onEnter,
  onLeave,
  onClick,
}: {
  index: number
  service: Service
  active: boolean
  inView: boolean
  onEnter?: () => void
  onLeave?: () => void
  onClick: () => void
}) {
  const def = SLABS[index]
  const text = service.ribbon.toUpperCase()
  const n = text.length
  const fontSize = Math.min(def.text.max, def.text.len / (n * 0.58))
  const textLength = Math.min(def.text.len, n * 0.6 * fontSize)

  return (
    // drop-in (one after another)
    <motion.div
      custom={index}
      variants={dropVariants}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: index + 1 }}
    >
      {/* float while hovered */}
      <motion.div
        className="h-full w-full"
        animate={active ? { y: [0, -12, 0], scale: 1.015 } : { y: 0, scale: 1 }}
        transition={
          active
            ? {
                y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                scale: { type: 'spring', stiffness: 260, damping: 18 },
              }
            : { duration: 0.3, ease: EASE }
        }
      >
        <svg
          viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
          className="pointer-events-none block h-full w-full overflow-visible"
        >
          <g
            role="button"
            tabIndex={0}
            aria-label={`${service.title}. ${service.description}`}
            aria-expanded={active}
            onPointerEnter={onEnter}
            onPointerLeave={onLeave}
            onFocus={onEnter}
            onBlur={onLeave}
            onClick={onClick}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }}
            className="outline-none focus-visible:[filter:drop-shadow(0_0_10px_#D9FF3A)]"
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
          >
            {/* the thickness */}
            <polygon
              points={SHAPES[index].side}
              fill={def.side}
              stroke={SIDE_STROKE}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            {/* the front face */}
            <polygon
              points={SHAPES[index].face}
              fill={FACE}
              stroke={active ? LIME : FACE_STROKE}
              strokeWidth={active ? 4 : 3}
              strokeLinejoin="round"
            />
            <text
              aria-hidden
              transform={`translate(${def.text.x} ${def.text.y}) rotate(${def.text.r})`}
              textAnchor="middle"
              dominantBaseline="central"
              textLength={textLength}
              lengthAdjust="spacingAndGlyphs"
              fontSize={fontSize}
              fill="#ffffff"
              style={{
                fontFamily: 'var(--font-title), sans-serif',
                fontStyle: 'italic',
                fontWeight: 700,
                pointerEvents: 'none',
              }}
            >
              {text}
            </text>
          </g>
        </svg>
      </motion.div>
    </motion.div>
  )
}

function ServiceCard({ service, rotate = 1.4 }: { service: Service; rotate?: number }) {
  return (
    <div
      className="relative rounded-2xl border-2 border-ink bg-paper-cream p-4 text-ink shadow-[9px_9px_0_#05103F] xl:p-5"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <span className="absolute -top-3 left-4 rounded-full border-2 border-ink bg-brand-lime px-2.5 py-0.5 font-body text-[9px] uppercase tracking-[0.2em]">
        Service {service.code}
      </span>
      <h3 className="mt-1.5 font-title text-2xl leading-none xl:text-3xl">{service.title}</h3>
      <p className="mt-2 font-note text-[15px] leading-snug xl:text-base">{service.description}</p>
      <ul className="mt-3 space-y-1">
        {service.deliverables.map((d) => (
          <li key={d} className="flex gap-2 font-body text-[10px] uppercase tracking-wide xl:text-[11px]">
            <span className="mt-[3px] inline-block h-2 w-2 shrink-0 rounded-full bg-brand-blue" />
            <span>{d}</span>
          </li>
        ))}
      </ul>
      <a
        href="#contact"
        className="mt-3 inline-flex items-center gap-1 font-body text-[10px] font-semibold uppercase tracking-[0.18em] underline decoration-2 underline-offset-4 hover:text-brand-blue"
      >
        Start a project →
      </a>
    </div>
  )
}

/* ---------- Desktop stage ---------- */

type LineData = {
  forIndex: number
  x1: number
  y1: number
  x2: number
  y2: number
  side: 'left' | 'right'
}

function DesktopServices() {
  const stageRef = useRef<HTMLDivElement>(null)
  const compRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [active, setActive] = useState<number | null>(null)
  const [line, setLine] = useState<LineData | null>(null)
  const inView = useInView(stageRef, { once: true, amount: 0.3 })

  const enter = useCallback((i: number) => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current)
    setActive(i)
  }, [])

  const leave = useCallback(() => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current)
    leaveTimer.current = setTimeout(() => setActive(null), 150)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (leaveTimer.current) clearTimeout(leaveTimer.current)
    }
  }, [])

  // Work out where the leader line starts (on the slab) and ends (on the description box).
  useLayoutEffect(() => {
    if (active === null) return
    const compute = () => {
      const stage = stageRef.current
      const comp = compRef.current
      const card = cardRef.current
      if (!stage || !comp || !card) return
      const sr = stage.getBoundingClientRect()
      const cr = comp.getBoundingClientRect()
      const def = SLABS[active]

      const x1 = cr.left - sr.left + ((def.anchor[0] - VB.x) / VB.w) * cr.width
      const y1 = cr.top - sr.top + ((def.anchor[1] - VB.y) / VB.h) * cr.height

      const x2 = def.card === 'right' ? card.offsetLeft : card.offsetLeft + card.offsetWidth
      const y2 = card.offsetTop + card.offsetHeight * 0.38
      setLine({ forIndex: active, x1, y1, x2, y2, side: def.card })
    }
    const raf = requestAnimationFrame(compute)
    window.addEventListener('resize', compute)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', compute)
    }
  }, [active])

  return (
    <>
      <div
        ref={stageRef}
        className="relative mr-auto ml-auto h-screen min-h-[700px] w-full overflow-hidden"
      >
        <StageBackdrop />

        {/* hint */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-end px-6 py-6 font-body text-[10px] uppercase tracking-[0.3em] text-white/75 md:px-12">
          <span>Hover a box for details</span>
        </div>

        {/* heading (top left) */}
        <div className="absolute left-6 top-24 z-20 w-[min(420px,26vw)] md:left-12">
          <p className="font-body text-[10px] uppercase tracking-[0.3em] text-white/75">What we do</p>
          <h2 className="mt-3 font-display text-[clamp(3.5rem,6vw,7rem)] leading-[0.95]">
            Our
            <br />
            Services<span className="text-brand-lime">.</span>
          </h2>
        </div>

        {/* the staircase: one drawing, four slabs on top of each other */}
        <div
          ref={compRef}
          className="absolute inset-y-0 left-1/2 h-full -translate-x-1/2"
          style={{ aspectRatio: `${VB.w} / ${VB.h}` }}
        >
          {SERVICES.slice(0, SLABS.length).map((service, i) => (
            <Slab
              key={service.id}
              index={i}
              service={service}
              active={active === i}
              inView={inView}
              onEnter={() => enter(i)}
              onLeave={leave}
              onClick={() => enter(i)}
            />
          ))}
        </div>

        {/* leader line */}
        {active !== null && line && line.forIndex === active && (
          <svg
            key={active}
            className="pointer-events-none absolute inset-0 z-[28] h-full w-full overflow-visible"
            aria-hidden
          >
            <motion.path
              d={(() => {
                const dir = line.side === 'right' ? 1 : -1
                const bend = Math.min(38, Math.abs(line.x2 - line.x1) * 0.28)
                return `M ${line.x1} ${line.y1} L ${line.x1 + dir * bend} ${line.y1} L ${
                  line.x2 - dir * bend
                } ${line.y2} L ${line.x2} ${line.y2}`
              })()}
              fill="none"
              stroke={LIME}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE }}
            />
            <motion.circle
              cx={line.x1}
              cy={line.y1}
              r={6}
              fill={LIME}
              stroke={SIDE_DARK}
              strokeWidth={2}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
            />
            <circle cx={line.x2} cy={line.y2} r={3.5} fill={LIME} />
          </svg>
        )}

        {/* description callout */}
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key={active}
              ref={cardRef}
              onPointerEnter={() => enter(active)}
              onPointerLeave={leave}
              onFocus={() => enter(active)}
              onBlur={leave}
              className={`absolute z-30 w-[min(300px,23vw)] ${
                SLABS[active].card === 'right' ? 'right-[1.5%]' : 'left-[1.5%]'
              }`}
              style={{ top: `${SLABS[active].cardTop}%` }}
              initial={{
                opacity: 0,
                x: SLABS[active].card === 'right' ? 26 : -26,
                scale: 0.96,
              }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{
                opacity: 0,
                x: SLABS[active].card === 'right' ? 14 : -14,
                scale: 0.97,
                transition: { duration: 0.15 },
              }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <ServiceCard
                service={SERVICES[active]}
                rotate={SLABS[active].card === 'right' ? 1.4 : -1.4}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

/* ---------- Mobile / tablet: same staircase, tap a slab ---------- */

function MobileServices() {
  const [active, setActive] = useState<number | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { once: true, amount: 0.15 })

  return (
    <div ref={rootRef} className="relative z-10 overflow-hidden px-5 pb-24 pt-28">
      <StageBackdrop />
      <div className="relative mb-10">
        <p className="font-body text-[10px] uppercase tracking-[0.3em] text-white/75">What we do</p>
        <h2 className="mt-3 max-w-full font-display text-[clamp(4.25rem,18vw,6.5rem)] leading-[0.95]">
          Our
          <br />
          Services<span className="text-brand-lime">.</span>
        </h2>
        <p className="mt-5 font-body text-[10px] uppercase tracking-[0.3em] text-white/75">
          Tap a box to see more
        </p>
      </div>

      <div
        className="relative mx-auto w-full max-w-[460px]"
        style={{ aspectRatio: `${VB.w} / ${VB.h}` }}
      >
        {SERVICES.slice(0, SLABS.length).map((service, i) => (
          <Slab
            key={service.id}
            index={i}
            service={service}
            active={active === i}
            inView={inView}
            onClick={() => setActive((a) => (a === i ? null : i))}
          />
        ))}
      </div>

      <div className="relative mx-auto mt-8 max-w-[460px]">
        <AnimatePresence mode="wait">
          {active !== null && (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <div className="mx-auto h-5 w-px" style={{ background: LIME }} />
              <div className="pt-1">
                <ServiceCard service={SERVICES[active]} rotate={0.8} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---------- Section ---------- */

export default function Services() {
  const isMobile = useIsMobile()

  return (
    <section id="services" className="relative overflow-x-clip bg-brand-blue text-paper">
      {isMobile ? <MobileServices /> : <DesktopServices />}
    </section>
  )
}