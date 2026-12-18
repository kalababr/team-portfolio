'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef } from 'react'
import Marquee from './Marquee'
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'

const Lanyard = dynamic(() => import('./Lanyard'), { ssr: false })

type WordProps = {
  text: string
  className?: string // position + color + size
  rotate: number
  depth: number // how much it moves with mouse/scroll
  delay: number // when it pops in
  mx: MotionValue<number>
  my: MotionValue<number>
  scroll: MotionValue<number>
}

function Word({ text, className = '', rotate, depth, delay, mx, my, scroll }: WordProps) {
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform([my, scroll], ([m, s]: number[]) => m * depth - s * depth * 6)

  return (
    // layer 1: mouse + scroll movement
    <motion.div style={{ x, y }} className={`absolute ${className}`}>
      {/* layer 2: pop-in on load */}
      <motion.div
        initial={{ opacity: 0, scale: 0.4, rotate: rotate - 25, y: 120 }}
        animate={{ opacity: 1, scale: 1, rotate, y: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 12, delay }}
      >
        {/* layer 3: idle floating */}
        <motion.span
          className="block whitespace-nowrap leading-none"
          animate={{ y: [0, -12, 0] }}
          transition={{
            duration: 3 + depth / 40,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: delay + 1,
          }}
        >
          {text}
        </motion.span>
      </motion.div>
    </motion.div>
  )
}

function Star({ className = '', size = 120, delay = 0 }) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 28 : 50
    const a = (Math.PI * 2 * i) / 24
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')

  return (
    <motion.div
      className={`absolute ${className}`}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 10, delay }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      >
        <svg viewBox="0 0 100 100" width={size} height={size}>
          <polygon points={points} fill="#D9FF3A" />
        </svg>
      </motion.div>
    </motion.div>
  )
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null)

  // mouse position (-0.5 to 0.5), smoothed with a spring
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 60, damping: 15 })
  const my = useSpring(rawY, { stiffness: 60, damping: 15 })

  // scroll progress of the hero (0 at top, 1 when it has scrolled out)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX / window.innerWidth - 0.5)
      rawY.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [rawX, rawY])

  const shared = { mx, my, scroll: scrollYProgress }
  const size = 'text-[clamp(3.2rem,10vw,10rem)]'

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden bg-brand-blue">
      {/* dot pattern, fades near the center */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-30 [background-image:radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:28px_28px] [-webkit-mask-image:radial-gradient(circle_at_center,transparent_25%,black_80%)] [mask-image:radial-gradient(circle_at_center,transparent_25%,black_80%)]" />

      {/* layer 0: stars + big words, behind the badge */}
      <div className="pointer-events-none absolute inset-0 z-0 font-display">
        <Star className="right-[10%] top-[8%]" size={150} delay={0.5} />
        <Star className="bottom-[22%] left-[6%]" size={80} delay={0.8} />

        <Word
          text="Full-stack"
          rotate={-7}
          depth={70}
          delay={0.9}
          className={`left-[4%] top-[9%] text-brand-lime ${size}`}
          {...shared}
        />
        <Word
          text="& mobile"
          rotate={6}
          depth={100}
          delay={1.1}
          className={`right-[3%] top-[36%] text-paper ${size}`}
          {...shared}
        />
        <Word
          text="developers"
          rotate={-4}
          depth={50}
          delay={1.3}
          className={`bottom-[17%] left-[7%] text-transparent [-webkit-text-stroke:3px_#fff] ${size}`}
          {...shared}
        />
      </div>

      {/* layer 1: the 3D badge */}
      <div className="absolute inset-0 z-10">
        <Lanyard />
      </div>

      {/* layer 2: small text + buttons */}
      <div className="pointer-events-none absolute inset-x-0 bottom-20 z-20 flex flex-col items-center gap-4 px-6 text-center md:bottom-24">
        <motion.div
          className="flex gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.6 }}
        >
          <a
            href="#work"
            className="pointer-events-auto rounded-full bg-ink px-7 py-3 font-medium text-paper transition hover:scale-105"
          >
            See our work
          </a>
          <a
            href="#contact"
            className="pointer-events-auto rounded-full bg-paper px-7 py-3 font-medium text-ink transition hover:scale-105"
          >
            Contact us
          </a>
        </motion.div>
      </div>

      <Marquee />
    </section>
  )
}