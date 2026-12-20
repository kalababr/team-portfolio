'use client'

import { useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { FaTelegram } from 'react-icons/fa6'
import { SiUpwork } from 'react-icons/si'
import { LuMail } from 'react-icons/lu'
import { CONTACT, PROJECT_TYPES } from './contactConfig'

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error'

function Star({ size = 150 }: { size?: number }) {
  const points = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 28 : 50
    const a = (Math.PI * 2 * i) / 24
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <polygon points={points} fill="#D9FF3A" />
    </svg>
  )
}

const pill =
  'flex items-center gap-3 rounded-full border-2 border-ink bg-white px-5 py-3 font-title text-lg text-ink shadow-[4px_4px_0_0_#000] transition-transform hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-lime'

const field =
  'w-full border-b-2 border-ink bg-transparent py-2 font-note text-2xl leading-snug text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-brand-blue'

const label = 'block font-body text-[10px] uppercase tracking-[0.2em] text-ink/70'

export default function Contact() {
  const reduce = useReducedMotion()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [types, setTypes] = useState<string[]>([])
  const [spam, setSpam] = useState(false) // hidden honeypot: real people never tick it
  const [status, setStatus] = useState<Status>('idle')

  const toggleType = (t: string) =>
    setTypes((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]))

  const reset = () => {
    setName('')
    setEmail('')
    setMessage('')
    setTypes([])
    setStatus('idle')
  }

  // No form service set up yet? Open the visitor's email app with everything filled in.
  const openMailto = () => {
    const body = `Name: ${name}\nEmail: ${email}\nProject: ${types.join(', ') || 'Not specified'}\n\n${message}`
    const a = document.createElement('a')
    a.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`New project enquiry from ${name}`)}&body=${encodeURIComponent(body)}`
    document.body.appendChild(a) // some browsers ignore clicks on links that are not in the page
    a.click()
    a.remove()
    setStatus('mailto')
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    const key = process.env.NEXT_PUBLIC_WEB3FORMS_KEY
    if (!key) return openMailto()

    setStatus('sending')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: key,
          subject: `New project enquiry from ${name}`,
          from_name: name,
          name,
          email,
          project_type: types.join(', ') || 'Not specified',
          message,
          botcheck: spam,
        }),
      })
      const data = await res.json()
      setStatus(data.success ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section
      id="contact"
      className="relative overflow-x-clip bg-brand-blue text-white"
      style={{
        backgroundImage: 'radial-gradient(oklch(1 0 0 / 0.14) 1.5px, transparent 1.5px)',
        backgroundSize: '28px 28px',
      }}
    >
      <div className="mx-auto grid max-w-6xl gap-14 px-5 pb-16 pt-24 md:px-8 md:pt-32 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
        {/* left: the pitch + direct links */}
        <div className="relative">
          <span className="font-body text-[11px] uppercase tracking-[0.3em] text-white/70">Contact</span>
          <h2 className="mt-3 font-display text-[clamp(3.75rem,10vw,8.5rem)] leading-[0.9]">
            Got an
            <br />
            <span className="text-brand-lime">idea?</span>
          </h2>
          <p className="mt-6 max-w-md font-note text-2xl leading-snug">
            Tell us what you want to build. We will reply with honest next steps, not a sales pitch.
          </p>

          <ul className="mt-10 flex flex-col items-start gap-4">
            <li>
              <a href={`mailto:${CONTACT.email}`} className={pill}>
                <LuMail size={22} aria-hidden="true" />
                <span className="break-all">{CONTACT.email}</span>
              </a>
            </li>
            <li>
              <a href={CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={pill}>
                <FaTelegram size={22} aria-hidden="true" />
                Message on Telegram
              </a>
            </li>
            <li>
              <a href={CONTACT.upwork} target="_blank" rel="noopener noreferrer" className={pill}>
                <SiUpwork size={22} aria-hidden="true" />
                Hire us on Upwork
              </a>
            </li>
          </ul>

          <div className="pointer-events-none absolute bottom-2 right-0 hidden h-[150px] w-[150px] sm:block lg:right-6">
            <motion.div
              className="absolute inset-0"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
            >
              <Star />
            </motion.div>
            <span className="absolute inset-0 flex rotate-6 items-center justify-center font-display text-2xl leading-none text-ink">
              say hi
            </span>
          </div>
        </div>

        {/* right: the note to write */}
        <motion.div
          className="relative"
          initial={{ opacity: 0, y: 60, rotate: 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        >
          <div className="paper-grain relative rounded-xl border-2 border-ink bg-paper-cream p-6 pt-10 text-ink shadow-[8px_8px_0_0_#000] md:p-8 md:pt-12">
            <span
              aria-hidden="true"
              className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2 border border-black/10 bg-brand-lime/90"
            />

            {status === 'sent' ? (
              <div className="py-10 text-center" role="status">
                <span className="stamp inline-block -rotate-6 rounded-md border-4 border-stamp px-5 py-2 font-display text-5xl text-stamp">
                  Sent ✦
                </span>
                <p className="mt-6 font-note text-2xl leading-snug">
                  Thanks{name ? `, ${name.split(' ')[0]}` : ''}. We got your note and will write back to {email}.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-6 rounded-full border-2 border-ink px-5 py-2 font-body text-[11px] uppercase tracking-[0.2em] transition-colors hover:bg-ink hover:text-brand-lime"
                >
                  Write another
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-7">
                <div>
                  <h3 className="font-title text-3xl leading-none">New note</h3>
                  <p className="mt-2 font-note text-xl leading-snug text-ink/70">The more you tell us, the better we can help.</p>
                </div>

                <div>
                  <label htmlFor="c-name" className={label}>
                    Your name
                  </label>
                  <input
                    id="c-name"
                    className={field}
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                  />
                </div>

                <div>
                  <label htmlFor="c-email" className={label}>
                    Your email
                  </label>
                  <input
                    id="c-email"
                    className={field}
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jane@company.com"
                  />
                </div>

                <fieldset>
                  <legend className={label}>What are you building?</legend>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {PROJECT_TYPES.map((t) => {
                      const on = types.includes(t)
                      return (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleType(t)}
                          className={`rounded-full border-2 border-ink px-4 py-1.5 font-title text-base transition-colors ${
                            on ? 'bg-ink text-brand-lime' : 'bg-white hover:bg-brand-lime'
                          }`}
                        >
                          {t}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="c-message" className={label}>
                    Tell us about it
                  </label>
                  <textarea
                    id="c-message"
                    className={`${field} resize-none`}
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="What do you need, and by when?"
                  />
                </div>

                {/* honeypot, hidden from people */}
                <input
                  type="checkbox"
                  name="botcheck"
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  checked={spam}
                  onChange={(e) => setSpam(e.target.checked)}
                />

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="w-full rounded-full bg-ink px-6 py-4 font-display text-2xl text-brand-lime transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue disabled:opacity-60"
                >
                  {status === 'sending' ? 'Sending…' : 'Send it ✦'}
                </button>

                <div aria-live="polite" className="min-h-[1.5rem] font-note text-xl leading-snug">
                  {status === 'error' && (
                    <span className="text-stamp">
                      Something went wrong. Please try again, or write to{' '}
                      <a className="underline" href={`mailto:${CONTACT.email}`}>
                        {CONTACT.email}
                      </a>
                      .
                    </span>
                  )}
                  {status === 'mailto' && (
                    <span>
                      Your email app should open with the message ready. If it does not, write to{' '}
                      <a className="underline" href={`mailto:${CONTACT.email}`}>
                        {CONTACT.email}
                      </a>
                      .
                    </span>
                  )}
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  )
}