'use client'

import { motion, useReducedMotion } from 'framer-motion'
import type { IconType } from 'react-icons'
import { FaCss3Alt } from 'react-icons/fa6'
import {
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si'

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
  className: string // position (+ optional responsive visibility)
  size: number
  color: string
  opacity: number
  rot: number
}

const LIME = '#D9FF3A'
const BLUE = '#0245EC'
const WHITE = '#FFFFFF'

const icons: IconItem[] = [
  { Icon: SiHtml5, className: 'left-[4%] top-[16%]', size: 34, color: LIME, opacity: 0.6, rot: -12 },
  { Icon: FaCss3Alt, className: 'left-[11%] bottom-[14%]', size: 30, color: WHITE, opacity: 0.35, rot: 8 },
  { Icon: SiTypescript, className: 'left-[22%] top-[10%]', size: 28, color: BLUE, opacity: 0.95, rot: -6 },
  { Icon: SiReact, className: 'right-[6%] top-[16%]', size: 34, color: LIME, opacity: 0.6, rot: 10 },
  { Icon: SiNextdotjs, className: 'right-[15%] bottom-[12%]', size: 30, color: WHITE, opacity: 0.35, rot: -8 },
  { Icon: SiTailwindcss, className: 'hidden right-[26%] top-[10%] lg:block', size: 26, color: BLUE, opacity: 0.9, rot: -6 },
  { Icon: SiJavascript, className: 'hidden left-[6%] top-[52%] md:block', size: 24, color: LIME, opacity: 0.5, rot: 6 },
  { Icon: SiNodedotjs, className: 'hidden right-[5%] bottom-[42%] md:block', size: 26, color: BLUE, opacity: 0.85, rot: 12 },
]

function Word({
  text,
  hot,
  r,
  index,
  reduce,
}: {
  text: string
  hot: boolean
  r: number
  index: number
  reduce: boolean | null
}) {
  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, y: 34, scale: 0.6, rotate: r * 5 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: r }}
      viewport={{ once: true, amount: 0.5 }}
      transition={
        reduce
          ? { duration: 0 }
          : { type: 'spring', stiffness: 230, damping: 16, delay: index * 0.04 }
      }
      className="inline-block"
    >
      {/* hover wiggle */}
      <motion.span
        whileHover={reduce ? undefined : { rotate: r * -2, scale: 1.08 }}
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
  index,
  reduce,
}: IconItem & { index: number; reduce: boolean | null }) {
  return (
    <div className={`pointer-events-none absolute ${className}`}>
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: rot - 25 }}
        whileInView={{ opacity, scale: 1, rotate: rot }}
        viewport={{ once: true, amount: 0.4 }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: 'spring', stiffness: 160, damping: 13, delay: 0.1 + index * 0.05 }
        }
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 4 + (index % 3), repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icon size={size} color={color} />
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function Statement() {
  const reduce = useReducedMotion()

  return (
    // compact bridge between the hero and the work section
    <section id="statement" className="relative overflow-hidden bg-ink py-20 md:py-24">
      {icons.map((ic, i) => (
        <FloatingIcon key={i} {...ic} index={i} reduce={reduce} />
      ))}

      <div className="relative z-10 mx-auto max-w-6xl px-6 md:px-10">
        <h2 className="flex flex-wrap justify-center gap-x-[0.28em] gap-y-[0.08em] text-center font-statement text-[clamp(1.6rem,3.4vw,3.2rem)] leading-[1.2]">
          {words.map((w, i) => (
            <Word key={i} {...w} index={i} reduce={reduce} />
          ))}
        </h2>
      </div>
    </section>
  )
}
