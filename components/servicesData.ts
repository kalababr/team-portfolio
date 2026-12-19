export type Service = {
  id: string
  code: string
  ribbon: string // the big text on the ribbon
  title: string
  description: string
  deliverables: string[]
}

// Placeholder services. Edit the copy and add/remove items freely.
export const SERVICES: Service[] = [
  {
    id: 'web',
    code: '01',
    ribbon: 'Web Development',
    title: 'Web Development',
    description:
      'Fast, responsive websites and web apps built with modern React and Next.js — designed to load quickly, rank well, and grow with your business.',
    deliverables: [
      'Marketing sites & landing pages',
      'Full-stack web apps & dashboards',
      'Performance, SEO & accessibility',
      'CMS & content integration',
    ],
  },
  {
    id: 'mobile',
    code: '02',
    ribbon: 'Mobile Apps',
    title: 'Mobile Apps',
    description:
      'Cross-platform iOS and Android apps built with React Native and Expo — smooth animations, offline-ready experiences, and a native feel.',
    deliverables: [
      'iOS & Android from one codebase',
      'Push notifications & deep linking',
      'App Store & Play Store release',
      'Offline-first sync',
    ],
  },
  {
    id: 'design',
    code: '03',
    ribbon: 'UI/UX Design',
    title: 'UI/UX Design',
    description:
      'Interfaces that feel obvious to use and memorable to look at — from wireframes and design systems to polished, motion-rich prototypes.',
    deliverables: [
      'User flows & wireframes',
      'Design systems & components',
      'Interactive prototypes',
      'Motion & micro-interactions',
    ],
  },
  {
    id: 'backend',
    code: '04',
    ribbon: 'Backend & APIs',
    title: 'Backend & APIs',
    description:
      'Reliable server-side foundations: APIs, authentication, databases and cloud deployments that keep your product fast and secure.',
    deliverables: [
      'REST & realtime APIs',
      'Auth, roles & security',
      'Database design (Postgres / Supabase)',
      'Cloud deployment & monitoring',
    ],
  },
]
