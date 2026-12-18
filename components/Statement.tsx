'use client'

import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import type { IconType } from 'react-icons'
import { FaCss3Alt, FaJava } from 'react-icons/fa6'
import {
  SiCplusplus,
  SiExpo,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si'

const CSharp: IconType = ({ size = 24, color = 'currentColor' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <path d="M12 0.9 L21.6 6.45 V17.55 L12 23.1 L2.4 17.55 V6.45 Z" />
    <text
      x="12"
      y="15.6"
      textAnchor="middle"
      fontSize="9"
      fontWeight="800"
      fill="#000"
      fontFamily="Arial, sans-serif"
    >
      C#
    </text>
  </svg>
)

const words = [
  { text: 'Driven', hot: false, r: -2 },
  { text: 'by', hot: false, r: 3 },
  { text: 'curiosity,', hot: true, r: -3 },
  { text: 'shaped', hot: false, r: 2 },
  { text: 'by', hot: false, r: -3 },
  { text: 'creativity,', hot: true, r: 2 },
  { text: 'and', hot: false, r: -2 },
  { text: 'brought', hot: false, r: 3 },
  { text: 'to', hot: false, r: -3 },
  { text: 'life', hot: false, r: 2 },
  { text: 'through', hot: false, r: -2 },
  { text: 'code.', hot: true, r: 3 },
]

type IconItem = {
  Icon: IconType
  className: string // position
  size: number
  color: string
  opacity: number
  rot: number
  depth: number // how far it drifts while scrolling
}

const LIME = '#D9FF3A'
const BLUE = '#0245EC'
const WHITE = '#FFFFFF'

const icons: IconItem[] = [
  // top row
  { Icon: SiHtml5, className: 'left-[4%] top-[9%]', size: 60, color: LIME, opacity: 0.55, rot: -12, depth: 60 },
  { Icon: FaCss3Alt, className: 'left-[17%] top-[19%]', size: 54, color: WHITE, opacity: 0.45, rot: 8, depth: 80 },
  { Icon: SiTypescript, className: 'left-[31%] top-[6%]', size: 48, color: BLUE, opacity: 0.9, rot: -6, depth: 50 },
  { Icon: SiReact, className: 'left-[46%] top-[14%]', size: 58, color: LIME, opacity: 0.55, rot: 10, depth: 70 },
  { Icon: SiNextdotjs, className: 'hidden md:block right-[31%] top-[5%]', size: 48, color: WHITE, opacity: 0.45, rot: -8, depth: 60 },
  { Icon: SiNodedotjs, className: 'hidden md:block right-[17%] top-[17%]', size: 54, color: BLUE, opacity: 0.9, rot: 12, depth: 90 },
  { Icon: SiJavascript, className: 'right-[5%] top-[8%]', size: 56, color: LIME, opacity: 0.55, rot: -10, depth: 50 },
  // bottom row
  { Icon: FaJava, className: 'left-[5%] bottom-[10%]', size: 58, color: WHITE, opacity: 0.45, rot: 10, depth: 60 },
  { Icon: CSharp, className: 'left-[19%] bottom-[20%]', size: 56, color: LIME, opacity: 0.55, rot: -8, depth: 80 },
  { Icon: SiCplusplus, className: 'left-[33%] bottom-[6%]', size: 52, color: BLUE, opacity: 0.9, rot: 6, depth: 50 },
  { Icon: SiGit, className: 'hidden md:block right-[33%] bottom-[14%]', size: 46, color: LIME, opacity: 0.55, rot: -12, depth: 70 },
  { Icon: SiSupabase, className: 'hidden md:block right-[19%] bottom-[6%]', size: 50, color: WHITE, opacity: 0.45, rot: 8, depth: 60 },
  { Icon: SiTailwindcss, className: 'right-[5%] bottom-[17%]', size: 54, color: BLUE, opacity: 0.9, rot: -6, depth: 90 },
  { Icon: SiExpo, className: 'hidden md:block left-[47%] bottom-[5%]', size: 46, color: LIME, opacity: 0.55, rot: 10, depth: 40 },
]

type WordProps = {
  text: string
  hot: boolean
  r: number
  index: number
  total: number
  progress: MotionValue<number>
}

function Word({ text, hot, r, index, total, progress }: WordProps) {
  // each word gets its own slice of the scroll (5% to 75% of the section)
  const start = 0.05 + (index / total) * 0.7
  const end = start + 0.08

  const opacity = useTransform(progress, [start, end], [0, 1])
  const y = useTransform(progress, [start, end], [90, 0])
  const scale = useTransform(progress, [start, end], [0.4, 1])
  const rotate = useTransform(progress, [start, end], [r * 6, r])

  return (
    // scroll-driven pop-in
    <motion.span style={{ opacity, y, scale, rotate }} className="inline-block">
      {/* hover wiggle */}
      <motion.span
        whileHover={{ rotate: r * -2, scale: 1.08 }}
        transition={{ type: 'spring', stiffness: 300, damping: 12 }}
        className={`inline-block cursor-default ${hot ? 'text-brand-lime' : 'text-paper'}`}
      >
        {text}
      </motion.span>
    </motion.span>
  )
}

function FloatingIcon({
  Icon,
  className,
  size,
  color,
  opacity,
  rot,
  depth,
  index,
  progress,
}: IconItem & { index: number; progress: MotionValue<number> }) {
  // drifts up/down as you scroll
  const y = useTransform(progress, [0, 1], [depth, -depth])

  return (
    <motion.div style={{ y }} className={`pointer-events-none absolute ${className}`}>
      {/* pop-in */}
      <motion.div
        initial={{ opacity: 0, scale: 0.4, rotate: rot - 25 }}
        whileInView={{ opacity, scale: 1, rotate: rot }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 140, damping: 12, delay: index * 0.08 }}
      >
        {/* idle floating */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4 + (index % 3), repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icon size={size} color={color} />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default function Statement() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  })

  return (
    // tall section: the inner part stays pinned while you scroll through it
    <section ref={ref} id="statement" className="relative h-[260vh] bg-ink">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden px-6 md:px-16">
        {icons.map((ic, i) => (
          <FloatingIcon key={i} {...ic} index={i} progress={scrollYProgress} />
        ))}

        <h2 className="relative z-10 flex max-w-7xl flex-wrap justify-center gap-x-[0.3em] gap-y-[0.05em] text-center font-statement text-[clamp(1.75rem,4.6vw,4.75rem)] leading-[1.25]">
          {words.map((w, i) => (
            <Word key={i} {...w} index={i} total={words.length} progress={scrollYProgress} />
          ))}
        </h2>
      </div>
    </section>
  )
}