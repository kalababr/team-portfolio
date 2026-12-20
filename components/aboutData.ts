// FAKE people and details. Replace with the real team when ready.
// Photos live in /public/team/. Use your own photo files, e.g. '/team/kal.jpg'.

export type Tone = 'lime' | 'blue' | 'pink'

export type Person = {
  id: string
  name: string
  role: string
  location: string
  image: string
  tone: Tone // card colour
  email: string
  bio: string
  projects: string[]
  note: string
  tilt: string // resting tilt of the hanging card
  drop: string // how far down the string the card hangs
}

export const people: Person[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    role: 'Full-Stack Developer',
    location: 'City, Country',
    image: '/team/maya-portrait.jpg',
    tone: 'blue',
    email: 'maya@example.com',
    bio: 'Builds the parts of a site you never see: databases, logins and fast, secure code.',
    projects: ['Booking website · Web app', 'Online shop · Next.js', 'Admin dashboard · Internal tool'],
    note: 'Simple to use means it is finished.',
    tilt: '-5deg',
    drop: '45px',
  },
  {
    id: 'theo',
    name: 'Theo Bennett',
    role: 'Mobile Developer',
    location: 'City, Country',
    image: '/team/theo-portrait.jpg',
    tone: 'lime',
    email: 'theo@example.com',
    bio: 'Makes mobile apps that feel smooth on iPhone and Android, all from one codebase.',
    projects: ['Delivery app · React Native', 'Fitness tracker · Expo', 'Ticketing app · Mobile'],
    note: 'Thoughtful by design. Playful by nature.',
    tilt: '3deg',
    drop: '83px',
  },
  {
    id: 'ella',
    name: 'Ella Morgan',
    role: 'Frontend & UI Developer',
    location: 'City, Country',
    image: '/team/ella-portrait.jpg',
    tone: 'pink',
    email: 'ella@example.com',
    bio: 'Turns designs into clean, calm pages, with motion only where it actually helps.',
    projects: ['Landing page · Web design', 'Portfolio site · Animation', 'Design system · UI'],
    note: 'Always looking for what to leave out.',
    tilt: '-3deg',
    drop: '32px',
  },
]