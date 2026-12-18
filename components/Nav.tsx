'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const links = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Team', href: '#team' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)

  // lock page scroll while the menu is open + close on Escape
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    setOpen(false)
    // wait for the overlay to close, then scroll to the section
    setTimeout(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    }, 450)
  }

  return (
    <>
      {/* top bar: pointer-events-none so the badge can still be dragged near the corners */}
      <motion.header
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-end px-6 py-5 md:px-12"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
      >


        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          className={`pointer-events-auto rounded-full px-6 py-3 font-medium transition hover:scale-105 ${
            open ? 'bg-ink text-paper' : 'bg-brand-lime text-ink'
          }`}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="fixed inset-0 z-40 flex flex-col justify-center bg-brand-lime px-6 md:px-16"
            initial={{ clipPath: 'circle(0% at 90% 5%)' }}
            animate={{ clipPath: 'circle(150% at 90% 5%)' }}
            exit={{ clipPath: 'circle(0% at 90% 5%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="font-display text-ink">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.div
                    initial={{ y: '110%', rotate: 6 }}
                    animate={{ y: 0, rotate: 0 }}
                    exit={{ y: '110%', rotate: 6 }}
                    transition={{
                      duration: 0.6,
                      ease: [0.22, 1, 0.36, 1],
                      delay: 0.3 + i * 0.07,
                    }}
                  >
                    <a
                      href={l.href}
                      onClick={(e) => go(e, l.href)}
                      className="inline-block text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.1] transition duration-300 hover:-rotate-2 hover:translate-x-4 hover:text-brand-blue"
                    >
                      <span className="mr-4 align-top font-body text-base text-ink/60 md:text-xl">
                        0{i + 1}
                      </span>
                      {l.label}
                    </a>
                  </motion.div>
                </li>
              ))}
            </ul>

           
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}