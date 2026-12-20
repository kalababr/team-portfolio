// FAKE reviews, placeholders only. Replace with real client feedback
// (or remove the section) before the site goes public.

export type Tone = 'cream' | 'yellow' | 'pink' | 'white' | 'blue' | 'ink'

export type Review = {
  id: string
  quote: string
  name: string
  project: string // small tag on the note, e.g. "Booking website"
  stars: number // 1 to 5
  tone: Tone
  rotate: number // resting tilt in degrees
  offset: string // extra top margin on desktop so the wall looks scattered
}

export const reviews: Review[] = [
  {
    id: 'r1',
    quote: 'They explained every step in plain words and the site went live on the day they promised.',
    name: 'Daniel K.',
    project: 'Booking website',
    stars: 5,
    tone: 'cream',
    rotate: -3,
    offset: '',
  },
  {
    id: 'r2',
    quote: 'Our app feels fast and simple. Customers stopped calling us to ask how things work.',
    name: 'Marta T.',
    project: 'Delivery app',
    stars: 5,
    tone: 'blue',
    rotate: 2.5,
    offset: 'lg:mt-14',
  },
  {
    id: 'r3',
    quote: 'Clear updates every few days, so I always knew where the project stood.',
    name: 'Samuel B.',
    project: 'Online shop',
    stars: 5,
    tone: 'yellow',
    rotate: -2,
    offset: 'lg:mt-4',
  },
  {
    id: 'r4',
    quote: 'Good design and clean code. A couple of small delays, but they told me early and fixed things fast.',
    name: 'Hanna W.',
    project: 'Admin dashboard',
    stars: 4,
    tone: 'pink',
    rotate: 3,
    offset: '',
  },
  {
    id: 'r5',
    quote: 'Easy to work with and they listen. I would hire them again for the next version.',
    name: 'Yonas A.',
    project: 'Landing page',
    stars: 5,
    tone: 'ink',
    rotate: -2.5,
    offset: 'lg:mt-10',
  },
]