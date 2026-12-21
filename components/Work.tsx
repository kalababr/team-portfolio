'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { WORK, type FolderTone, type WorkProject } from './projects'

const EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1]

type Rect = { left: number; top: number; width: number; height: number }
type FlightStage = 'lift' | 'measuring' | 'fly'
type FlightState = {
  id: string
  index: number
  isFront: boolean
  from: Rect
  to?: Rect
  stage: FlightStage
}

const TONE: Record<FolderTone, string> = {
  blue: 'bg-folder-blue text-white',
  orange: 'bg-folder-orange text-white',
  green: 'bg-folder-green text-white',
  purple: 'bg-folder-purple text-white',
  red: 'bg-folder-red text-white',
  pink: 'bg-folder-pink text-white',
  yellow: 'bg-folder-yellow text-black',
}

const TAB_H = 44
const STEP = 62
const BODY_H = 300

const toneOf = (p: WorkProject) => TONE[p.tone]
const isRemote = (src: string) => src.startsWith('http')

function useIsMobile(breakpoint = 768) {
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

/* ---------- Folder faces (shared by the stack, the flying folder and the cover) ---------- */

function FolderCoverFace({ project }: { project: WorkProject }) {
  return (
    <>
      <span className="paper-grain absolute inset-0" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 right-1 select-none font-title text-[9.5rem] leading-none opacity-15 md:text-[12.5rem]"
      >
        {project.code}
      </span>
      <span className="absolute inset-x-6 bottom-6 block">
        <span className="inline-block rounded-2xl border-2 border-ink bg-paper-cream px-5 py-3 font-title text-4xl leading-none text-ink shadow-[4px_4px_0_0_#000] md:text-6xl">
          {project.title}
        </span>
      </span>
    </>
  )
}

function FolderStackFace({ project, isFront }: { project: WorkProject; isFront: boolean }) {
  return (
    <>
      <span className="paper-grain absolute inset-0" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 right-1 select-none font-title text-[9.5rem] leading-none opacity-15 md:text-[12.5rem]"
      >
        {project.code}
      </span>

      <span className="absolute inset-x-5 top-3 flex items-center justify-between gap-3 font-body text-[10px] uppercase tracking-[0.2em]">
        <span className="rounded-full border-2 border-current/40 px-3 py-1">
          Case {project.code} · {project.kind}
        </span>
        <span className="rounded-full border-2 border-current/40 px-3 py-1">{project.year}</span>
      </span>

      {isFront && (
        <span className="absolute inset-x-5 bottom-6 flex items-end justify-between gap-6">
          <span className="block rounded-2xl border-2 border-ink bg-paper-cream px-5 py-3 font-title text-4xl leading-none text-ink shadow-[4px_4px_0_0_#000] md:text-6xl">
            {project.title}
          </span>
          <span className="hidden rounded-full border-2 border-ink bg-paper-cream px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-ink shadow-[2px_2px_0_0_#000] md:block">
            Pick a tab to open
          </span>
        </span>
      )}
    </>
  )
}

/* ---------- Closed stack ---------- */

function FolderStack({
  leavingId,
  onOpen,
}: {
  leavingId: string | null
  onOpen: (id: string, index: number, body: HTMLElement | null) => void
}) {
  const n = WORK.length
  return (
    <motion.div
      key="stack"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.45, ease: EASE }}
      className="relative mx-auto w-full max-w-4xl"
      style={{ height: (n - 1) * STEP + TAB_H + BODY_H, perspective: 1600 }}
    >
      {WORK.map((p, i) => {
        const tabLeft = `${4 + (i % 6) * 15}%`
        const isFront = i === n - 1
        // when one is clicked: it lifts and turns (flying clone), the others drop away
        const state = leavingId ? (leavingId === p.id ? 'picked' : 'away') : 'rest'

        return (
          <motion.div
            key={p.id}
            className="pointer-events-none absolute inset-x-0"
            style={{
              top: i * STEP,
              zIndex: leavingId === p.id ? 50 : i + 1,
              height: TAB_H + BODY_H,
            }}
            variants={{
              rest: { y: 0, opacity: 1, rotateX: 0, scale: 1 },
              // the flying clone takes over from here in the same frame
              picked: {
                opacity: 0,
                transition: { duration: 0 },
              },
              away: {
                y: 88,
                opacity: 0,
                rotateX: -6,
                scale: 0.97,
                transition: { duration: 0.5, delay: Math.max(0, n - 1 - i) * 0.03, ease: [0.4, 0, 0.2, 1] },
              },
            }}
            initial={false}
            animate={state}
          >
            <button
              type="button"
              onClick={(e) => {
                const body = e.currentTarget.querySelector<HTMLElement>('.folder-body')
                onOpen(p.id, i, body)
              }}
              aria-label={`Open ${p.title}`}
              className="folder group pointer-events-none absolute inset-0 text-left"
            >
              {/* tab */}
              <span
                className={`folder-tab pointer-events-auto absolute top-0 flex h-[44px] items-center gap-2 rounded-t-xl border-2 border-b-0 border-ink px-4 font-title text-[15px] ${toneOf(p)}`}
                style={{ left: tabLeft }}
              >
                <span className="opacity-60">{p.code}</span>
                <span>{p.title}</span>
              </span>

              {/* body: colored folder with grain + a large index numeral */}
              <span
                className={`folder-body pointer-events-auto absolute inset-x-0 bottom-0 block overflow-hidden rounded-2xl border-2 border-ink ${toneOf(p)}`}
                style={{ height: BODY_H + 2 }}
              >
                <FolderStackFace project={p} isFront={isFront} />
              </span>
            </button>
          </motion.div>
        )
      })}
    </motion.div>
  )
}

/* ---------- Flying folder: lifts off the stack, then unfolds into the open cover ---------- */

function FlyingFolder({
  flight,
  project,
  onAdvance,
  onComplete,
}: {
  flight: FlightState
  project: WorkProject
  onAdvance: (next: 'measuring') => void
  onComplete: () => void
}) {
  const lifted = flight.stage !== 'fly'
  const flying = flight.stage === 'fly' && !!flight.to
  const rect = flying ? flight.to! : flight.from

  return (
    <motion.div
      className="pointer-events-none absolute z-50"
      style={{ transformOrigin: '50% 50%' }}
      initial={{
        left: flight.from.left,
        top: flight.from.top,
        width: flight.from.width,
        height: flight.from.height,
        y: 0,
        scale: 1,
      }}
      animate={{
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        y: lifted ? -68 : 0,
        scale: lifted ? 1.04 : 1,
        filter: lifted
          ? 'drop-shadow(0 24px 22px rgba(0, 0, 0, 0.26))'
          : 'drop-shadow(0 0 0 rgba(0, 0, 0, 0))',
      }}
      transition={
        flight.stage === 'lift'
          ? { duration: 0.36, ease: EASE }
          : flight.stage === 'measuring'
            ? { duration: 0 }
            : { duration: 0.58, ease: [0.22, 0.9, 0.24, 1] }
      }
      onAnimationComplete={() => {
        if (flight.stage === 'lift') onAdvance('measuring')
        else if (flight.stage === 'fly') onComplete()
      }}
    >
      <span
        className={`folder-body absolute inset-0 block overflow-hidden rounded-2xl border-2 border-ink ${toneOf(project)}`}
      >
        <motion.span
          className="absolute inset-0 block"
          animate={{ opacity: flying ? 0 : 1 }}
          transition={{ duration: flying ? 0.34 : 0.18, ease: EASE }}
        >
          <FolderStackFace project={project} isFront={flight.isFront} />
        </motion.span>
        <motion.span
          className="absolute inset-0 block"
          animate={{ opacity: flying ? 1 : 0 }}
          transition={{ duration: flying ? 0.34 : 0.18, ease: EASE }}
        >
          <FolderCoverFace project={project} />
        </motion.span>
      </span>

      <motion.span
        className={`folder-tab pointer-events-none absolute flex h-[44px] items-center gap-2 rounded-t-xl border-2 border-b-0 border-ink px-4 font-title text-[15px] ${toneOf(project)}`}
        style={{ left: `${4 + (flight.index % 6) * 15}%`, top: -42 }}
        animate={{ opacity: lifted ? 1 : 0 }}
        transition={{ duration: lifted ? 0 : 0.2 }}
      >
        <span className="opacity-60">{project.code}</span>
        <span>{project.title}</span>
      </motion.span>
    </motion.div>
  )
}

/* ---------- Left page: the papers ---------- */

type PaperKey = 'excerpt' | 'notes' | 'receipt'

function Paperclip() {
  return (
    <svg viewBox="0 0 24 60" className="absolute -top-6 left-6 h-14 w-6 text-paperclip" aria-hidden>
      <path
        d="M8 18 V44 a4 4 0 0 0 8 0 V12 a6 6 0 0 0 -12 0 V46 a8 8 0 0 0 16 0 V20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Stamp({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`stamp inline-block rounded-md border-2 border-stamp px-2.5 py-1 font-title text-sm uppercase tracking-[0.15em] text-stamp ${className}`}
    >
      {children}
    </span>
  )
}

function Desk({ project }: { project: WorkProject }) {
  const deskRef = useRef<HTMLDivElement>(null)
  const isMobile = useIsMobile()
  const [order, setOrder] = useState<PaperKey[]>(['receipt', 'excerpt', 'notes'])
  const [deal, setDeal] = useState(0)

  const front = (k: PaperKey) => setOrder((o) => [...o.filter((x) => x !== k), k])
  const z = (k: PaperKey) => order.indexOf(k) + 1

  const paperProps = (k: PaperKey, rotate: number, delay: number) => ({
    drag: !isMobile,
    dragConstraints: deskRef,
    dragMomentum: false,
    dragElastic: 0.08,
    onPointerDown: () => front(k),
    initial: { opacity: 0, y: 40, rotate: rotate * 2 },
    animate: { opacity: 1, y: 0, x: 0, rotate },
    whileDrag: { scale: 1.04, rotate: 0, cursor: 'grabbing' },
    transition: { duration: 0.55, delay: delay + 0.5, ease: EASE },
    style: { zIndex: z(k) },
  })

  return (
    <div
      key={`${project.id}-${deal}`}
      ref={deskRef}
      className="relative flex flex-col gap-6 md:block md:h-full"
    >
      {/* Excerpt A: the brief */}
      <motion.article
        {...paperProps('excerpt', -3, 0.05)}
        className="paper paper-grain relative bg-paper-pink p-5 text-ink md:absolute md:left-[3%] md:top-[2%] md:w-[72%]"
      >
        <div className="flex items-center justify-between font-body text-[10px] uppercase tracking-[0.2em] opacity-70">
          <span>Excerpt A</span>
          <span>File {project.code}</span>
        </div>
        <h4 className="mt-3 font-title text-2xl leading-tight">The brief</h4>
        <p className="mt-2 font-note text-lg leading-snug">{project.brief}</p>
        <div className="mt-4 border-t border-ink/20 pt-3">
          <div className="font-body text-[10px] uppercase tracking-[0.2em] opacity-60">Role</div>
          <div className="mt-1 font-note text-lg">{project.role}</div>
        </div>
      </motion.article>

      {/* Notebook: field notes */}
      <motion.article
        {...paperProps('notes', 2.5, 0.15)}
        className="paper paper-lined relative bg-paper-cream py-5 pl-14 pr-5 text-ink md:absolute md:right-[3%] md:top-[31%] md:w-[68%]"
      >
        <div className="flex items-center justify-between font-body text-[10px] uppercase tracking-[0.2em] opacity-70">
          <span>Field notes</span>
          <span>{project.year}</span>
        </div>
        <h4 className="mt-[14px] font-title text-xl leading-[28px]">What we did</h4>
        <ul className="font-note text-[18px] leading-[28px]">
          {project.notes.map((note) => (
            <li key={note} className="flex gap-2">
              <span className="opacity-50">-</span>
              <span>{note}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-end">
          <Stamp className="-rotate-6">{project.stamp}</Stamp>
        </div>
      </motion.article>

      {/* Receipt: the facts */}
      <motion.article
        {...paperProps('receipt', 4, 0.25)}
        className="paper receipt relative bg-paper-yellow px-5 pb-8 pt-7 text-ink md:absolute md:bottom-[4%] md:left-[5%] md:w-[50%]"
      >
        <Paperclip />
        <div className="text-center">
          <div className="font-title text-sm uppercase tracking-[0.15em]">
            Receipt #{project.code.padStart(4, '0')}
          </div>
          <div className="mt-1 font-body text-[10px] uppercase tracking-[0.25em] opacity-60">
            {project.title}
          </div>
        </div>
        <div className="my-3 border-t border-dashed border-ink/40" />
        <dl className="space-y-1.5 font-note text-[17px]">
          {project.receipt.map((r) => (
            <div key={r.label} className="flex items-baseline gap-2">
              <dt className="shrink-0">{r.label}</dt>
              <span className="mb-1 flex-1 border-b border-dotted border-ink/40" />
              <dd className="shrink-0 font-bold">{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="my-3 border-t border-dashed border-ink/40" />
        <div className="flex items-baseline justify-between font-title text-sm uppercase">
          <span>{project.total.label}</span>
          <span>{project.total.value}</span>
        </div>
      </motion.article>

      {/* hint + reset */}
      <div className="z-[10] flex items-center gap-3 font-body text-[10px] uppercase tracking-[0.2em] opacity-80 md:absolute md:right-0 md:top-0">
        <span className="hidden lg:inline">Drag the papers</span>
        <button
          type="button"
          onClick={() => setDeal((d) => d + 1)}
          className="rounded-full border border-current/40 px-3 py-1.5 hover:opacity-70"
        >
          Tidy desk
        </button>
      </div>
    </div>
  )
}

/* ---------- Right page: the project (scrollable) ---------- */

function ProjectPage({
  project,
  reveal,
  onClose,
}: {
  project: WorkProject
  reveal: boolean
  onClose: () => void
}) {
  const images = project.images ?? []
  const fit = project.fit ?? 'cover'
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="page-scroll order-first max-h-[85vh] overflow-y-auto rounded-xl bg-paper-cream text-ink md:order-none md:h-full md:max-h-none md:overscroll-contain"
      initial={false}
      animate={reveal ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
      transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
    >
      {/* sticky bar: always visible while you scroll the photos */}
      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b-2 border-ink/10 bg-paper-cream/95 px-5 py-3 backdrop-blur md:px-7">
        <div className="min-w-0">
          <p className="font-body text-[10px] uppercase tracking-[0.2em] opacity-60">
            Case {project.code} · {project.kind} · {project.year}
          </p>
          <p className="truncate font-title text-xl">{project.title}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-full border border-ink/30 px-3 py-1.5 font-body text-[10px] uppercase tracking-[0.18em] hover:bg-ink/10"
        >
          Close file
        </button>
      </div>

      <div className="p-5 md:p-7">
        <h3
          className={`inline-block rounded-2xl px-5 py-3 font-title text-4xl leading-[0.95] md:text-5xl ${toneOf(project)}`}
        >
          {project.title}
        </h3>

        <div className="mt-5">
          <div className="font-body text-[10px] uppercase tracking-[0.2em] opacity-60">Role</div>
          <div className="mt-1 font-note text-xl">{project.role}</div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.map((t) => (
            <span
              key={t}
              className="rounded-full border border-ink/30 px-2.5 py-0.5 font-body text-[10px] uppercase tracking-wider"
            >
              {t}
            </span>
          ))}
        </div>

        {/* links and downloads */}
        {project.links && project.links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.links.map((l, i) => {
              const external = !l.href.startsWith('/')
              return (
                <a
                  key={l.href}
                  href={l.href}
                  {...(l.download ? { download: true } : {})}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`rounded-full px-6 py-3 font-body text-sm font-medium transition hover:scale-105 ${
                    i === 0 ? 'bg-ink text-paper' : 'bg-ink/10 text-ink hover:bg-ink/20'
                  }`}
                >
                  {l.label}
                </a>
              )
            })}
          </div>
        )}

        {/* the project pictures */}
        <div className="mt-8 space-y-6">
          {images.length > 0 ? (
            images.map((src, i) => (
              <figure key={src}>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-ink/10 ring-4 ring-ink">
                  <Image
                    src={src}
                    alt={`${project.title}, picture ${i + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 560px"
                    unoptimized={isRemote(src)}
                    className={fit === 'contain' ? 'object-contain' : 'object-cover object-top'}
                  />
                </div>
                <figcaption className="mt-2 font-body text-[10px] uppercase tracking-[0.2em] opacity-60">
                  Picture {i + 1} of {images.length}
                </figcaption>
              </figure>
            ))
          ) : (
            <div className="rounded-xl border-2 border-dashed border-ink/30 p-8 text-center font-note text-2xl opacity-70">
              Project pictures go here. Add images to public/work and list them in projects.ts.
            </div>
          )}
        </div>

        <div className="py-8 text-center font-title text-sm uppercase tracking-[0.2em] opacity-40">
          End of file
        </div>
      </div>
    </motion.div>
  )
}

/* ---------- Folder cover that swings open ---------- */

function Cover({
  project,
  swing,
  reduce,
  visible,
  measureRef,
  onDone,
}: {
  project: WorkProject
  swing: boolean
  reduce: boolean
  visible: boolean
  measureRef: RefObject<HTMLSpanElement | null>
  onDone: () => void
}) {
  return (
    <motion.span
      ref={measureRef}
      className="pointer-events-none absolute inset-0 z-30 block"
      style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
      initial={false}
      animate={
        !visible
          ? { rotateY: 0, opacity: 0 }
          : swing
            ? { rotateY: -170, opacity: [1, 0.96, 0, 0] }
            : { rotateY: 0, opacity: 1 }
      }
      transition={{
        rotateY: swing
          ? { duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.02, ease: [0.65, 0, 0.35, 1] }
          : { duration: 0 },
        opacity: !visible
          ? { duration: 0 }
          : swing
            ? { duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.02, times: [0, 0.75, 0.92, 1] }
            : { duration: 0 },
      }}
      onAnimationComplete={() => {
        if (swing) onDone()
      }}
    >
      {/* front of the cover: colored folder, no photo */}
      <span
        className={`absolute inset-0 block overflow-hidden rounded-2xl border-2 border-ink ${toneOf(project)}`}
        style={{ backfaceVisibility: 'hidden' }}
      >
        <FolderCoverFace project={project} />
      </span>

      {/* inside of the cover (seen while it swings) */}
      <span
        className={`paper-grain absolute inset-0 block rounded-2xl border-2 border-ink ${toneOf(project)}`}
        style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden' }}
      />
    </motion.span>
  )
}

/* ---------- Open folder ---------- */

function OpenFolder({
  project,
  active,
  stageRef,
  onCoverRect,
  onSelect,
  onClose,
}: {
  project: WorkProject
  active: boolean
  stageRef: RefObject<HTMLDivElement | null>
  onCoverRect: (rect: Rect) => void
  onSelect: (id: string) => void
  onClose: () => void
}) {
  const [first] = useState(project) // the folder that was clicked
  const reduce = useReducedMotion()
  const [swingState, setSwingState] = useState(false)
  const [revealState, setRevealState] = useState(false)
  const [coverGone, setCoverGone] = useState(false)
  const coverRef = useRef<HTMLSpanElement>(null)
  const measured = useRef(false)
  const morphDone = !!reduce || active
  const swing = !!reduce || (active && swingState)
  const reveal = !!reduce || (active && revealState)

  useEffect(() => {
    if (!active || reduce) return
    const timers = [
      setTimeout(() => setSwingState(true), 180),
      setTimeout(() => setRevealState(true), 420),
    ]
    return () => timers.forEach(clearTimeout)
  }, [active, reduce])

  useLayoutEffect(() => {
    if (reduce || measured.current) return
    const el = coverRef.current
    const stage = stageRef.current
    if (!el || !stage) return
    measured.current = true
    const r = el.getBoundingClientRect()
    const s = stage.getBoundingClientRect()
    onCoverRect({ left: r.left - s.left, top: r.top - s.top, width: r.width, height: r.height })
  }, [onCoverRect, reduce, stageRef])

  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
      {/* side tabs: pick another project (top row on mobile) */}
      <nav
        aria-label="Case files"
        className={`order-first flex gap-2 overflow-x-auto pb-1 transition-all duration-500 motion-reduce:transition-none md:order-last md:flex-col md:overflow-visible md:pt-16 ${
          morphDone ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-4 opacity-0'
        }`}
      >
        {WORK.map((p) => {
          const activeTab = p.id === project.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              aria-current={activeTab ? 'true' : undefined}
              className={`side-tab shrink-0 rounded-lg px-3 py-2 text-left font-title text-[13px] transition-transform duration-300 md:rounded-l-none md:rounded-r-xl md:py-3 ${toneOf(p)} ${
                activeTab ? 'md:translate-x-0' : 'md:-translate-x-3 md:hover:translate-x-0'
              }`}
            >
              <span className="opacity-60">{p.code}</span> <span>{p.title}</span>
            </button>
          )
        })}
      </nav>

      {/* the folder */}
      <div className="relative pt-[44px]">
        <span
          className={`absolute left-6 top-0 flex h-[46px] items-center gap-2 rounded-t-xl border-2 border-b-0 border-ink px-4 font-title text-[15px] transition-opacity duration-300 motion-reduce:transition-none ${toneOf(project)} ${
            morphDone ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="opacity-60">{project.code}</span>
          <span>{project.title}</span>
        </span>

        <div
          className={`relative rounded-2xl border-2 p-3 transition-colors duration-200 motion-reduce:transition-none md:p-4 ${
            morphDone
              ? `paper-grain border-ink ${toneOf(project)}`
              : 'border-transparent bg-transparent'
          }`}
          style={{ perspective: 2400 }}
        >
          {/* two pages */}
          <div
            className={`grid gap-3 md:h-[720px] md:grid-cols-2 md:grid-rows-[minmax(0,1fr)] ${
              morphDone ? 'visible' : 'invisible'
            }`}
          >
            {/* left page: papers */}
            <div className="desk relative min-h-[420px] rounded-xl p-3 md:min-h-0 md:overflow-hidden md:p-4">
              <Desk key={project.id} project={project} />
            </div>

            {/* right page: project info + photos (scrolls on its own) */}
            <ProjectPage
              key={project.id}
              project={project}
              reveal={reveal}
              onClose={onClose}
            />
          </div>

          {/* the cover: arrives from the flying folder, then swings open once */}
          {!coverGone && !reduce && (
            <Cover
              project={first}
              swing={swing}
              reduce={!!reduce}
              visible={active}
              measureRef={coverRef}
              onDone={() => setCoverGone(true)}
            />
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- Section ---------- */

export default function Work() {
  const [openId, setOpenId] = useState<string | null>(null)
  const [openReady, setOpenReady] = useState(false)
  const [flight, setFlight] = useState<FlightState | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const open = WORK.find((p) => p.id === openId) ?? null
  const first = WORK[0]?.code ?? '01'
  const last = WORK[WORK.length - 1]?.code ?? '01'

  const scrollTop = () =>
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  // click a folder: it lifts, rotates to vertical, flies into the open-folder
  // cover position, then the cover swings open (no disappearing gap in between)
  const openFolder = (id: string, index: number, body: HTMLElement | null) => {
    if (flight || openId) return
    scrollTop()
    if (reduce) {
      setOpenId(id)
      setOpenReady(true)
      return
    }
    const stage = stageRef.current
    if (!stage || !body) {
      setOpenId(id)
      setOpenReady(true)
      return
    }
    const r = body.getBoundingClientRect()
    const s = stage.getBoundingClientRect()
    setFlight({
      id,
      index,
      isFront: index === WORK.length - 1,
      stage: 'lift',
      from: { left: r.left - s.left, top: r.top - s.top, width: r.width, height: r.height },
    })
  }

  const advanceFlight = (next: 'measuring') => {
    if (!flight || next !== 'measuring') return
    setFlight({ ...flight, stage: 'measuring' })
    setOpenId(flight.id)
  }

  const handleCoverRect = useCallback((rect: Rect) => {
    setFlight((f) => (f && f.stage === 'measuring' ? { ...f, to: rect, stage: 'fly' } : f))
  }, [])

  const finishFlight = () => {
    setFlight(null)
    setOpenReady(true)
  }

  const closeFolder = () => {
    setOpenId(null)
    setOpenReady(false)
    setFlight(null)
    scrollTop()
  }

  // Esc closes the open folder
  useEffect(() => {
    if (!openId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenId(null)
        sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openId])

  return (
    <section id="work" ref={sectionRef} className="overflow-x-clip bg-brand-lime text-ink">
      <div className="mx-auto max-w-7xl px-6 py-32 md:px-12">
        <div className="mb-14 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <p className="font-body text-xs uppercase tracking-[0.3em] opacity-60">Selected work</p>
            <h2 className="mt-3 font-title text-6xl tracking-tight md:text-8xl">
              Our work<span className="text-brand-blue">.</span>
            </h2>
          </div>
          <p className="font-body text-[11px] uppercase tracking-[0.2em] opacity-60">
            Files {first}-{last} · Websites &amp; mobile apps
          </p>
        </div>

        <div ref={stageRef} className="relative">
          {open ? (
            <OpenFolder
              key="open"
              project={open}
              active={openReady}
              stageRef={stageRef}
              onCoverRect={handleCoverRect}
              onSelect={(id) => setOpenId(id)}
              onClose={closeFolder}
            />
          ) : (
            <FolderStack key="stack" leavingId={flight?.id ?? null} onOpen={openFolder} />
          )}

          {flight &&
            (() => {
              const project = WORK.find((p) => p.id === flight.id)
              return project ? (
                <FlyingFolder
                  key="flying"
                  flight={flight}
                  project={project}
                  onAdvance={advanceFlight}
                  onComplete={finishFlight}
                />
              ) : null
            })()}
        </div>
      </div>
    </section>
  )
}
