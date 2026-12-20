'use client'

import { useState, type CSSProperties } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { LuArrowLeft, LuArrowUpRight, LuMapPin, LuRotateCw, LuSparkles } from 'react-icons/lu'
import { CONTACT } from './contactConfig'
import { people, type Person } from './aboutData'
import './about.css'

function PersonCard({ person, index }: { person: Person; index: number }) {
  const [flipped, setFlipped] = useState(false)
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="ab-slot"
      initial={reduce ? false : { opacity: 0, y: -90 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ type: 'spring', stiffness: 110, damping: 13, delay: index * 0.15 }}
    >
      <article
        className={`hanging-card c-${person.tone}`}
        style={{ '--tilt': person.tilt, '--drop': person.drop } as CSSProperties}
        aria-label={`${person.name} profile`}
      >
        <div className="hanger" aria-hidden="true">
          <span className="string" />
          <span className="clip">
            <i />
          </span>
        </div>

        <div className={`card-rotator ${flipped ? 'is-flipped' : ''}`}>
          {/* front */}
          <button
            className="card-face card-front"
            onClick={() => setFlipped(true)}
            aria-label={`View ${person.name}'s profile`}
            aria-expanded={flipped}
            inert={flipped}
          >
            <div className="card-top">
              <span>PEOPLE · {CONTACT.teamName.toUpperCase()}</span>
              <span>#0{index + 1}</span>
            </div>
            <div className="portrait-wrap">
              <Image
                src={person.image}
                alt={`${person.name}, ${person.role}`}
                fill
                sizes="(max-width: 700px) 72vw, 30vw"
                priority={index === 0}
              />
              <span className="portrait-label">A LITTLE ABOUT ME ↗</span>
            </div>
            <div className="person-info">
              <h3>{person.name}</h3>
              <p>{person.role}</p>
            </div>
            <div className="profile-row">
              <span>View profile</span>
              <span className="round-arrow">
                <LuArrowUpRight size={20} strokeWidth={2} />
              </span>
            </div>
            <span className="iridescence" aria-hidden="true" />
          </button>

          {/* back */}
          <div className="card-face card-back" inert={!flipped} aria-hidden={!flipped}>
            <div className="card-top">
              <span>A LITTLE CLOSER</span>
              <button className="back-button" onClick={() => setFlipped(false)} aria-label={`Close ${person.name}'s profile`}>
                <LuArrowLeft size={15} /> Back
              </button>
            </div>
            <div className="mini-profile">
              <Image src={person.image} alt="" width={52} height={52} />
              <div>
                <h3>{person.name}</h3>
                <p>{person.role}</p>
              </div>
            </div>
            <p className="location">
              <LuMapPin size={13} />
              {person.location}
            </p>
            <p className="bio">{person.bio}</p>
            <div className="projects">
              <h4>SELECTED PROJECTS</h4>
              {person.projects.map((project) => (
                <p key={project}>
                  <span>{project}</span>
                  <LuArrowUpRight size={14} />
                </p>
              ))}
            </div>
            <div className="connect">
              <div>
                <h4>LET’S CONNECT</h4>
                <a href={`mailto:${person.email}`}>
                  {person.email}
                  <LuArrowUpRight size={13} />
                </a>
              </div>
              <QRCodeSVG
                value={`mailto:${person.email}`}
                size={58}
                bgColor="transparent"
                fgColor="currentColor"
                title={`Email ${person.name}`}
              />
            </div>
            <p className="back-note">{person.note}</p>
          </div>
        </div>

        <span className="card-caption" aria-hidden="true">
          0{index + 1} / THE HUMAN SIDE
        </span>
      </article>
    </motion.div>
  )
}

export default function About() {
  return (
    <section id="about" className="about-section" aria-labelledby="about-title">
      <div className="about-page">
        <header className="masthead">
          <span className="studio-name">
            {CONTACT.teamName.toUpperCase()}
            <span className="studio-word">INDEPENDENT DEV TEAM</span>
          </span>
          <span className="edition">
            A SMALL TEAM. A SHARED POINT OF VIEW.
            <span className="edition-dot" />
          </span>
        </header>

        <div className="intro">
          <div>
            <p className="eyebrow">
              <span />
              About us <span className="eyebrow-divider">·</span> The people
            </p>
            <h2 id="about-title">
              Meet the people
              <br />
              <span>behind the work.</span>
              <span className="headline-star" aria-hidden="true">
                ✳
              </span>
            </h2>
          </div>
          <div className="intro-aside">
            <p>
              Different minds, shared curiosity. A small team making thoughtful things together.
            </p>
            <span className="team-tag">
              <span className="tag-dots">
                <i />
                <i />
                <i />
              </span>
              3 people, one team
            </span>
          </div>
        </div>

        <div className="team-stage" role="group" aria-label="Meet our team">
          <svg className="clothesline" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true">
            <path d="M -20 18 Q 720 135 1460 14" />
          </svg>
          <span className="wire-knot knot-left" aria-hidden="true" />
          <span className="wire-knot knot-right" aria-hidden="true" />
          <div className="card-grid">
            {people.map((person, index) => (
              <PersonCard person={person} index={index} key={person.id} />
            ))}
          </div>
          <span className="stage-note">
            <LuSparkles size={15} strokeWidth={1.6} /> A few good humans. A whole lot of ideas.
          </span>
        </div>

        <footer className="page-footer">
          <p>
            The people make the work<span className="footer-star">✳</span>
          </p>
          <p className="interaction-hint">
            <span className="hint-hover">
              <LuSparkles size={13} />
              Hover to shimmer
              <span className="hint-dot">·</span>
            </span>
            <LuRotateCw size={12} />
            Click / tap to flip
          </p>
          <span className="footer-index">03 / TOGETHER</span>
        </footer>
      </div>
    </section>
  )
}