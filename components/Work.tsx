'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { WORK, type FolderTone, type WorkProject } from './projects'

const EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1]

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

/* ---------- Closed stack ---------- */

function FolderStack({
  leavingId,
  onOpen,
}: {
  leavingId: string | null
  onOpen: (id: string) => void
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
        // when one is clicked: it lifts and tilts, the others drop away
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
              picked: {
                y: [0, -58, -78],
                opacity: 1,
                rotateX: [0, -46, 0],
                scale: [1, 1.03, 1.055],
                transition: { duration: 0.72, times: [0, 0.42, 1], ease: EASE },
              },
              away: {
                y: 150,
                opacity: 0,
                rotateX: -18,
                scale: 0.96,
                transition: { duration: 0.4, ease: EASE },
              },
            }}
            initial={false}
            animate={state}
          >
            <button
              type="button"
              onClick={() => onOpen(p.id)}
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
              <motion.span
                layout={leavingId === p.id}
                layoutId={leavingId === p.id ? 'work-folder-shell' : undefined}
                transition={{ layout: { duration: 0.62, ease: EASE } }}
                className={`folder-body pointer-events-auto absolute inset-x-0 bottom-0 block overflow-hidden rounded-2xl border-2 border-ink ${toneOf(p)}`}
                style={{ height: BODY_H + 2 }}
              >
                <span className="paper-grain absolute inset-0" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 right-1 select-none font-title text-[9.5rem] leading-none opacity-15 md:text-[12.5rem]"
                >
                  {p.code}
                </span>

                <span className="absolute inset-x-5 top-3 flex items-center justify-between gap-3 font-body text-[10px] uppercase tracking-[0.2em]">
                  <span className="rounded-full border-2 border-current/40 px-3 py-1">
                    Case {p.code} · {p.kind}
                  </span>
                  <span className="rounded-full border-2 border-current/40 px-3 py-1">{p.year}</span>
                </span>

                {isFront && (
                  <span className="absolute inset-x-5 bottom-6 flex items-end justify-between gap-6">
                    <span className="block rounded-2xl border-2 border-ink bg-paper-cream px-5 py-3 font-title text-4xl leading-none text-ink shadow-[4px_4px_0_0_#000] md:text-6xl">
                      {p.title}
                    </span>
                    <span className="hidden rounded-full border-2 border-ink bg-paper-cream px-3 py-1 font-body text-[11px] font-semibold uppercase tracking-[0.18em] text-ink shadow-[2px_2px_0_0_#000] md:block">
                      Pick a tab to open
                    </span>
                  </span>
                )}
              </motion.span>
            </button>
          </motion.div>
        )
      })}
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
  onDone,
}: {
  project: WorkProject
  swing: boolean
  reduce: boolean
  onDone: () => void
}) {
  return (
    <motion.span
      layout
      layoutId="work-folder-shell"
      className="pointer-events-none absolute inset-0 z-30 block"
      style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
      initial={false}
      animate={swing ? { rotateY: -170, opacity: [1, 0.96, 0, 0] } : { rotateY: 0, opacity: 1 }}
      transition={{
        layout: { duration: reduce ? 0 : 0.62, ease: EASE },
        rotateY: swing
          ? { duration: reduce ? 0 : 0.95, delay: reduce ? 0 : 0.02, ease: [0.65, 0, 0.35, 1] }
          : { duration: 0 },
        opacity: swing
          ? { duration: reduce ? 0 : 0.95, delay: reduce ? 0 : 0.02, times: [0, 0.75, 0.92, 1] }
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
  onSelect,
  onClose,
}: {
  project: WorkProject
  onSelect: (id: string) => void
  onClose: () => void
}) {
  const [first] = useState(project) // the folder that was clicked
  const reduce = useReducedMotion()
  const [morphDoneState, setMorphDoneState] = useState(false)
  const [swingState, setSwingState] = useState(false)
  const [revealState, setRevealState] = useState(false)
  const [coverGone, setCoverGone] = useState(false)
  const morphDone = !!reduce || morphDoneState
  const swing = !!reduce || swingState
  const reveal = !!reduce || revealState

  useEffect(() => {
    if (reduce) return
    const timers = [
      setTimeout(() => setMorphDoneState(true), 620),
      setTimeout(() => setSwingState(true), 760),
      setTimeout(() => setRevealState(true), 1020),
    ]
    return () => timers.forEach(clearTimeout)
  }, [reduce])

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
          const active = p.id === project.id
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              aria-current={active ? 'true' : undefined}
              className={`side-tab shrink-0 rounded-lg px-3 py-2 text-left font-title text-[13px] transition-transform duration-300 md:rounded-l-none md:rounded-r-xl md:py-3 ${toneOf(p)} ${
                active ? 'md:translate-x-0' : 'md:-translate-x-3 md:hover:translate-x-0'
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

          {/* the cover: morphs up from the stack, then swings open once */}
          {!coverGone && !reduce && (
            <Cover
              project={first}
              swing={swing}
              reduce={!!reduce}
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
  const [leavingId, setLeavingId] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const reduce = useReducedMotion()
  const open = WORK.find((p) => p.id === openId) ?? null
  const first = WORK[0]?.code ?? '01'
  const last = WORK[WORK.length - 1]?.code ?? '01'

  const scrollTop = () =>
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  // click a folder: it lifts and stands upright, the others drop away,
  // then it morphs into the open folder and the cover swings open
  const openFolder = (id: string) => {
    if (leavingId) return
    scrollTop()
    if (reduce) {
      setOpenId(id)
      return
    }
    setLeavingId(id)
    timer.current = setTimeout(() => {
      setOpenId(id)
      setLeavingId(null)
    }, 720)
  }

  const closeFolder = () => {
    setOpenId(null)
    scrollTop()
  }

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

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

        <LayoutGroup id="work-folders">
          {open ? (
            <OpenFolder
              key="open"
              project={open}
              onSelect={(id) => setOpenId(id)}
              onClose={closeFolder}
            />
          ) : (
            <FolderStack key="stack" leavingId={leavingId} onOpen={openFolder} />
          )}
        </LayoutGroup>
      </div>
    </section>
  )
}
