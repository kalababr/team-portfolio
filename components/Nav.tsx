'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { LuArrowUpRight, LuMenu, LuX } from 'react-icons/lu'

const links = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'Contact', href: '#contact' },
]

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const SCROLL_THRESHOLD = 72

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pinned, setPinned] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)
  const desktopNavRef = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()

  // track scroll position: active section + collapsed state
  useEffect(() => {
    let raf = 0
    let lastScrolled = false
    const update = () => {
      raf = 0

      const nextScrolled = window.scrollY > SCROLL_THRESHOLD
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled
        setScrolled(nextScrolled)
        setHovered(false)
        setPinned(false)
      }

      const line = window.innerHeight * 0.38
      let current = ''
      let closest = -Infinity
      for (const l of links) {
        const el = document.querySelector(l.href)
        if (!el) continue
        const top = el.getBoundingClientRect().top
        if (top <= line && top > closest) {
          closest = top
          current = l.href
        }
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // lock page scroll while the mobile menu is open, close on Escape
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus(), 120)
    return () => {
      document.body.style.overflow = ''
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  // close the pinned desktop menu on outside click or Escape
  useEffect(() => {
    if (!pinned) return
    const onDown = (e: PointerEvent) => {
      if (desktopNavRef.current && !desktopNavRef.current.contains(e.target as Node)) {
        setPinned(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPinned(false)
    }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [pinned])

  // desktop: full bar at top; on scroll collapse to hamburger; expand on hover / pin on click
  const desktopCompact = scrolled && !hovered && !pinned

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault()
    setPinned(false)
    setHovered(false)
    const wasOpen = open
    if (wasOpen) setOpen(false)
    const scroll = () => {
      if (href === '#top') {
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
        return
      }
      const target = document.querySelector<HTMLElement>(href)
      if (!target) return
      // Use layout offsets (not getBoundingClientRect) so section entrance
      // transforms can't skew where anchor navigation lands.
      let absoluteTop = 0
      let node: HTMLElement | null = target
      while (node) {
        absoluteTop += node.offsetTop
        node = node.offsetParent as HTMLElement | null
      }
      const scrollPad =
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
      window.scrollTo({
        top: Math.max(0, absoluteTop - scrollPad),
        behavior: reduce ? 'auto' : 'smooth',
      })
    }
    // let the overlay release the scroll lock before scrolling
    if (wasOpen) window.setTimeout(scroll, 80)
    else scroll()
  }

  return (
    <>
      <motion.header
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3 md:pt-4"
        initial={reduce ? false : { opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduce ? { duration: 0 } : { delay: 0.35, duration: 0.55, ease: EASE }}
      >
        {/* standalone brand sticker: hides once you scroll down */}
        <motion.a
          href="#top"
          onClick={(e) => go(e, '#top')}
          aria-label="OddThree — back to top"
          aria-hidden={scrolled}
          tabIndex={scrolled ? -1 : 0}
          initial={false}
          animate={
            scrolled
              ? { opacity: 0, y: -18, scale: 0.8 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={reduce ? { duration: 0 } : { duration: 0.25, ease: EASE }}
          className={`group absolute left-4 top-3 block h-11 w-11 rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue md:left-8 md:top-4 lg:h-[60px] lg:w-[60px] ${
            scrolled ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          <span className="relative flex h-full w-full -rotate-2 items-center justify-center rounded-[15px] border-2 border-ink bg-paper-cream p-1 shadow-[3px_3px_0_0_#000] transition-transform duration-200 group-hover:rotate-0 group-hover:scale-105 motion-reduce:transition-none lg:rounded-[18px] lg:p-1.5 lg:shadow-[4px_4px_0_0_#000]">
            <span
              aria-hidden="true"
              className="absolute -top-2 left-1/2 h-2.5 w-7 -translate-x-1/2 rotate-2 border border-ink/10 bg-paper-yellow/90"
            />
            <Image
              src="/brand-mark.png"
              alt=""
              width={620}
              height={620}
              priority
              sizes="(min-width: 1024px) 60px, 44px"
              className="relative h-full w-full object-contain"
            />
          </span>
        </motion.a>

        {/* mobile / tablet menu button */}
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className={`pointer-events-auto inline-flex h-11 items-center rounded-full border-2 border-ink font-title text-lg leading-none shadow-[3px_3px_0_0_#000] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue active:translate-y-px active:shadow-[1px_1px_0_0_#000] motion-reduce:transition-none lg:hidden ${
            open ? 'bg-ink text-paper' : 'bg-brand-lime text-ink'
          } ${
            scrolled && !open ? 'w-11 justify-center' : 'gap-1.5 px-4'
          }`}
        >
          {open ? (
            <LuX size={18} strokeWidth={2.4} aria-hidden="true" />
          ) : (
            <LuMenu size={18} strokeWidth={2.4} aria-hidden="true" />
          )}
          {(!scrolled || open) && <span>{open ? 'Close' : 'Menu'}</span>}
        </button>

        {/* desktop nav pill: full at top, collapses to a hamburger when scrolled */}
        <nav
          ref={desktopNavRef}
          aria-label="Primary"
          onMouseEnter={() => {
            if (scrolled) setHovered(true)
          }}
          onMouseLeave={() => {
            if (scrolled) setHovered(false)
          }}
          className={`pointer-events-auto hidden items-center rounded-full border-2 border-ink motion-reduce:transition-none lg:flex lg:overflow-hidden lg:transition-[height,padding,background-color,box-shadow] lg:duration-300 lg:ease-[cubic-bezier(0.22,1,0.36,1)] ${
            desktopCompact
              ? 'h-12 justify-center bg-brand-lime p-0 shadow-[4px_4px_0_0_#000]'
              : `h-[60px] bg-paper-cream shadow-[5px_5px_0_0_#000] ${
                  scrolled ? 'gap-1.5 px-1.5' : 'gap-1.5 pl-2.5 pr-1.5'
                }`
          }`}
        >
          {scrolled && (
            <button
              type="button"
              onClick={() => setPinned((p) => !p)}
              aria-expanded={!desktopCompact}
              aria-controls="primary-links"
              aria-label="Toggle navigation"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue motion-reduce:transition-none ${
                desktopCompact
                  ? 'bg-transparent'
                  : 'border-2 border-ink bg-brand-lime shadow-[2px_2px_0_0_#000] hover:-translate-y-0.5 hover:rotate-3'
              }`}
            >
              <LuMenu size={20} strokeWidth={2.4} aria-hidden="true" />
            </button>
          )}

          <div
            id="primary-links"
            inert={desktopCompact}
            aria-hidden={desktopCompact}
            className={`grid min-w-0 transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              desktopCompact ? 'grid-cols-[0fr] opacity-0' : 'grid-cols-[1fr] opacity-100'
            }`}
          >
            <div className="min-w-0 overflow-hidden">
              <div className="flex w-max items-center gap-1.5">
                <ul className="flex items-center gap-0.5">
                  {links.map((l) => {
                    const isActive = active === l.href
                    return (
                      <li key={l.href}>
                        <a
                          href={l.href}
                          onClick={(e) => go(e, l.href)}
                          aria-current={isActive ? 'location' : undefined}
                          className={`relative inline-flex items-center rounded-full px-3.5 py-2 font-title text-[17px] leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-blue ${
                            isActive
                              ? 'bg-brand-lime text-ink shadow-[2px_2px_0_0_#000]'
                              : 'text-ink/70 hover:bg-brand-lime/60 hover:text-ink'
                          }`}
                        >
                          {l.label}
                        </a>
                      </li>
                    )
                  })}
                </ul>

                <a
                  href="#contact"
                  onClick={(e) => go(e, '#contact')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 border-ink bg-brand-lime px-4 py-2.5 font-title text-[17px] leading-none text-ink shadow-[3px_3px_0_0_#000] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#000] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-blue active:translate-y-0 active:shadow-[1px_1px_0_0_#000]"
                >
                  Start a project
                  <LuArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </nav>
      </motion.header>

      {/* full-screen menu for mobile / tablet */}
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            className="fixed inset-0 z-40 flex flex-col justify-center bg-brand-lime px-6 md:px-16"
            initial={reduce ? { opacity: 0 } : { clipPath: 'circle(0% at 50% 6%)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'circle(150% at 50% 6%)' }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15 } }
                : {
                    clipPath: 'circle(0% at 50% 6%)',
                    transition: { duration: 0.45, ease: [0.76, 0, 0.24, 1] },
                  }
            }
            transition={reduce ? { duration: 0.15 } : { duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="font-display text-ink">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.div
                    initial={reduce ? false : { y: '110%', rotate: 6 }}
                    animate={{ y: 0, rotate: 0 }}
                    exit={
                      reduce
                        ? { opacity: 0, transition: { duration: 0 } }
                        : { y: '110%', rotate: 6, transition: { duration: 0.3, ease: EASE } }
                    }
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { duration: 0.6, ease: EASE, delay: 0.3 + i * 0.07 }
                    }
                  >
                    <a
                      ref={i === 0 ? firstLinkRef : undefined}
                      href={l.href}
                      onClick={(e) => go(e, l.href)}
                      aria-current={active === l.href ? 'location' : undefined}
                      className="inline-flex items-baseline gap-3 text-[clamp(2.5rem,9vw,5.5rem)] leading-[1.1] transition duration-300 hover:-rotate-2 hover:translate-x-4 hover:text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue md:gap-4"
                    >
                      <span className="font-body text-base text-ink/60 md:text-xl">0{i + 1}</span>
                      <span className={active === l.href ? 'underline decoration-4 underline-offset-8' : ''}>
                        {l.label}
                      </span>
                    </a>
                  </motion.div>
                </li>
              ))}
            </ul>

            <p className="mt-12 flex items-center gap-2 font-body text-[10px] font-medium uppercase tracking-[0.28em] text-ink/60">
              <span className="h-2 w-2 rounded-full bg-brand-blue" aria-hidden="true" />
              OddThree · Case files 01–05
            </p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
