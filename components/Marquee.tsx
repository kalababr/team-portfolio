'use client'

import { motion, useReducedMotion } from 'framer-motion'

const items = [
  'React',
  'Next.js',
  'TypeScript',
  'React Native',
  'Expo',
  'Node.js',
  'Supabase',
  'Tailwind',
]

export default function Marquee() {
  const reduce = useReducedMotion()

  return (
    <div className="absolute -bottom-2 -left-4 -right-4 z-20 -rotate-2 overflow-hidden border-y-2 border-ink bg-brand-lime py-3">
      <motion.div
        className="flex w-max font-display text-2xl text-ink md:text-4xl"
        animate={reduce ? undefined : { x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      >
        {[...items, ...items].map((t, i) => (
          <span key={i} className="mr-10 flex items-center gap-10 whitespace-nowrap">
            {t}
            <span>✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}