import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import Statement from '@/components/Statement'
import Work from '@/components/Work'
import Services from '@/components/Services'
import Reviews from '@/components/Reviews'
import Contact from '@/components/Contact'
import About from '@/components/About'
import Footer from '@/components/Footer'
import SectionReveal from '@/components/SectionReveal'

export default function Home() {
  return (
    <main id="top">
      <Nav />
      <Hero />
      {/* Statement is the bridge into Work, so both share one sheet entry. */}
      <SectionReveal>
        <Statement />
        <Work />
      </SectionReveal>
      <SectionReveal>
        <About />
      </SectionReveal>
      <SectionReveal>
        <Services />
      </SectionReveal>
      <SectionReveal>
        <Reviews />
      </SectionReveal>
      <SectionReveal>
        <Contact />
        <Footer />
      </SectionReveal>
    </main>
  )
}