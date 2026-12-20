'use client'

import { useRef, type ReactNode } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'

/**
 * Treats a section group as a paper sheet that settles into place as it
 * scrolls into the viewport. The sheet overlaps the previous one with a
 * rounded ink edge, so section joins read as intentional layers instead
 * of flat color cuts.
 */
export default function SectionReveal({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.42'],
  })
  // light spring gives the sheet a little physical weight without lagging behind scroll
  const progress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    mass: 0.5,
    restDelta: 0.001,
  })
  const y = useTransform(progress, [0, 1], [44, 0])
  const radius = useTransform(progress, [0, 1], ['4rem', '2.25rem'])

  return (
    <div ref={ref} className={`relative z-10 -mt-12 md:-mt-16 ${className}`}>
      <motion.div
        style={
          reduce
            ? undefined
            : {
                y,
                borderTopLeftRadius: radius,
                borderTopRightRadius: radius,
              }
        }
        className="section-sheet relative origin-top overflow-clip rounded-t-[2.25rem] border-t-[3px] border-ink shadow-[0_-22px_46px_-24px_rgba(0,0,0,0.55)]"
      >
        {children}
      </motion.div>
    </div>
  )
}
