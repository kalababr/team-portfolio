'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { SERVICES, type Service } from './services'

const EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1]

// Desktop composition: stacked 3D boxes like the poster.
// left/top/width are percentages of the centered stage column.
const BOX_LAYOUT = [
  { left: 2, top: 4, width: 58, rotate: -2 },
  { left: 24, top: 20, width: 60, rotate: 1.5 },
  { left: 16, top: 36, width: 70, rotate: -1 },
  { left: 0, top: 51, width: 86, rotate: 2 },
]

// Place each callout on whichever side has free space.
const CARD_SIDE: ('left' | 'right')[] = ['right', 'left', 'left', 'right']
const CARD_TOP = [6, 20, 34, 48]

const MOBILE_BOX = [
  { ml: '0%', width: '82%' },
  { ml: '14%', width: '84%' },
  { ml: '6%', width: '92%' },
  { ml: '0%', width: '100%' },
]

const LIME = '#D9FF3A'
const SIDE_DARK = '#05103F'
const SIDE_MID = '#0A1E78'
const FACE = '#1B55FF'

// All boxes share the same entrance timing, so they fall together once.
const dropVariants = {
  hidden: { y: -760, opacity: 0, rotate: -9 },
  show: {
    y: 0,
    opacity: 1,
    rotate: 0,
    transition: { type: 'spring' as const, stiffness: 92, damping: 14, mass: 0.9 },
  },
}

// SVG geometry for a real 3D box (viewBox 1120 x 520):
// A-B-C-D is the distorted front face; depth extends down-left showing two solid sides.
const FACE_POINTS = '250,210 1010,30 1070,200 310,400'
const LEFT_SIDE_POINTS = '250,210 310,400 255,475 195,285'
const BOTTOM_SIDE_POINTS = '310,400 1070,200 1015,275 255,475'

function useIsMobile(breakpoint = 1024) {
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

/* ---------- The 3D box ---------- */

function BoxShape({ service }: { service: Service }) {
  return (
    <svg
      viewBox="0 0 1120 520"
      className="block h-auto w-full overflow-visible"
      role="img"
      aria-hidden
    >
      {/* left side face (depth) */}
      <polygon
        points={LEFT_SIDE_POINTS}
        fill={SIDE_MID}
        stroke="#040c30"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* bottom/underside face (depth) */}
      <polygon
        points={BOTTOM_SIDE_POINTS}
        fill={SIDE_DARK}
        stroke="#040c30"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* crease where the two side faces meet */}
      <line x1={310} y1={400} x2={255} y2={475} stroke="#02081f" strokeWidth={3} />
      {/* front face */}
      <polygon
        points={FACE_POINTS}
        fill={FACE}
        stroke="#08124f"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* subtle highlight along the top edge */}
      <line
        x1={262}
        y1={203}
        x2={1000}
        y2={36}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth={3}
      />
      <text
        transform="translate(660 208) rotate(-14)"
        textAnchor="middle"
        dominantBaseline="central"
        textLength={690}
        lengthAdjust="spacingAndGlyphs"
        fontSize={118}
        fill="#ffffff"
        style={{
          fontFamily: 'var(--font-title), sans-serif',
          fontStyle: 'italic',
          fontWeight: 700,
        }}
      >
        {service.ribbon.toUpperCase()}
      </text>
    </svg>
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
  const cardRef = useRef<HTMLDivElement>(null)
  const ribbonRefs = useRef<(HTMLDivElement | null)[]>([])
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

  const click = useCallback((i: number) => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current)
    setActive(i)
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

  // Measure the box edge and the callout box to draw the leader line.
  useLayoutEffect(() => {
    if (active === null) return
    const compute = () => {
      const stage = stageRef.current
      const source = ribbonRefs.current[active]
      const card = cardRef.current
      if (!stage || !source || !card) return
      const sr = stage.getBoundingClientRect()
      const rr = source.getBoundingClientRect()
      const side = CARD_SIDE[active]

      const x1 = (side === 'right' ? rr.right - rr.width * 0.04 : rr.left + rr.width * 0.04) - sr.left
      const y1 = rr.top + rr.height * 0.5 - sr.top

      const cardX = side === 'right' ? card.offsetLeft : card.offsetLeft + card.offsetWidth
      const cardY = card.offsetTop + card.offsetHeight * 0.38
      setLine({
        forIndex: active,
        x1,
        y1,
        x2: cardX,
        y2: cardY,
        side,
      })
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
      <h2 className="sr-only">Services</h2>
      <div
        ref={stageRef}
        className="relative mr-auto ml-auto h-screen min-h-[700px] w-full overflow-hidden"
      >
        <StageBackdrop />

        {/* top labels */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-6 font-body text-[10px] uppercase tracking-[0.3em] text-white/75 md:px-12">
          <span>What we do</span>
          <span>Hover a box for details</span>
        </div>

        {/* centered composition column */}
        <div className="absolute inset-y-0 left-1/2 w-[min(64vw,1020px)] -translate-x-1/2">
          {SERVICES.map((service, i) => {
            const layout = BOX_LAYOUT[i % BOX_LAYOUT.length]
            const isActive = active === i
            return (
              <motion.div
                key={service.id}
                variants={dropVariants}
                initial="hidden"
                animate={inView ? 'show' : 'hidden'}
                className="absolute"
                style={{
                  left: `${layout.left}%`,
                  top: `${layout.top}%`,
                  width: `${layout.width}%`,
                  zIndex: isActive ? 24 : i + 1,
                }}
              >
                <motion.button
                  type="button"
                  aria-label={`${service.title}. ${service.description}`}
                  aria-expanded={isActive}
                  onPointerEnter={() => enter(i)}
                  onPointerLeave={leave}
                  onFocus={() => enter(i)}
                  onBlur={leave}
                  onClick={() => click(i)}
                  className="block w-full cursor-pointer bg-transparent p-0 text-left outline-none focus-visible:drop-shadow-[0_0_18px_rgba(217,255,58,0.9)]"
                >
                  <motion.div
                    className="relative"
                    animate={isActive ? { y: [0, -10, 0], scale: 1.02 } : { y: 0, scale: 1 }}
                    transition={
                      isActive
                        ? {
                            y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                            scale: { type: 'spring', stiffness: 260, damping: 18 },
                          }
                        : { duration: 0.3, ease: EASE }
                    }
                  >
                    <div
                      ref={(el) => {
                        ribbonRefs.current[i] = el
                      }}
                      style={{ transform: `rotate(${layout.rotate}deg)` }}
                    >
                      <BoxShape service={service} />
                    </div>
                  </motion.div>
                </motion.button>
              </motion.div>
            )
          })}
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
                CARD_SIDE[active] === 'right' ? 'right-[1.5%]' : 'left-[1.5%]'
              }`}
              style={{ top: `${CARD_TOP[active]}%` }}
              initial={{
                opacity: 0,
                x: CARD_SIDE[active] === 'right' ? 26 : -26,
                scale: 0.96,
              }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{
                opacity: 0,
                x: CARD_SIDE[active] === 'right' ? 14 : -14,
                scale: 0.97,
                transition: { duration: 0.15 },
              }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <ServiceCard
                service={SERVICES[active]}
                rotate={CARD_SIDE[active] === 'right' ? 1.4 : -1.4}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

/* ---------- Mobile / tablet: stacked flow, tap to expand ---------- */

function MobileServices() {
  const [active, setActive] = useState<number | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { once: true, amount: 0.15 })

  return (
    <div ref={rootRef} className="relative z-10 overflow-hidden px-5 pb-24 pt-28">
      <StageBackdrop />
      <div className="relative mb-10 flex items-center justify-between font-body text-[10px] uppercase tracking-[0.3em] text-white/75">
        <span>What we do</span>
        <span>Tap a box</span>
      </div>

      <div className="relative space-y-5">
        {SERVICES.map((service, i) => {
          const isActive = active === i
          const layout = MOBILE_BOX[i % MOBILE_BOX.length]
          return (
            <motion.div
              key={service.id}
              variants={dropVariants}
              initial="hidden"
              animate={inView ? 'show' : 'hidden'}
              style={{ marginLeft: layout.ml, width: layout.width }}
            >
              <motion.button
                type="button"
                aria-label={`${service.title}. ${service.description}`}
                aria-expanded={isActive}
                onClick={() => setActive((a) => (a === i ? null : i))}
                className="block w-full cursor-pointer bg-transparent p-0 text-left outline-none"
                animate={isActive ? { y: [0, -7, 0] } : { y: 0 }}
                transition={
                  isActive
                    ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.3, ease: EASE }
                }
              >
                <BoxShape service={service} />
              </motion.button>

              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="mx-auto h-5 w-px" style={{ background: LIME }} />
                    <div className="pt-1">
                      <ServiceCard service={service} rotate={i % 2 ? -0.8 : 0.8} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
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
