export type FolderTone =
  | 'blue'
  | 'orange'
  | 'green'
  | 'purple'
  | 'red'
  | 'pink'
  | 'yellow'

export type WorkProject = {
  id: string
  code: string
  title: string
  kind: string
  year: string
  tone: FolderTone
  role: string
  brief: string
  stack: string[]
  notes: string[]
  stamp: string
  receipt: { label: string; value: string }[]
  total: { label: string; value: string }
  cover?: string // picture on the closed folder (defaults to images[0])
  images?: string[] // photos on the right page
  fit?: 'cover' | 'contain' // 'contain' suits phone screenshots
  links?: { label: string; href: string; download?: boolean }[]
}

// FAKE placeholder photos. Replace with real screenshots later,
// e.g. '/work/my-project/1.jpg' from the public folder.
const pics = (seed: string, n: number) =>
  Array.from({ length: n }, (_, i) => `https://picsum.photos/seed/${seed}-${i + 1}/1600/1000`)

// FAKE sample project. Replace these with real projects.
const sample = (n: number, tone: FolderTone, kind: string, pictureCount: number): WorkProject => {
  const images = pics(`sample${n}`, pictureCount)
  return {
    id: `sample-${n}`,
    code: String(n).padStart(2, '0'),
    title: `Sample ${n}`,
    kind,
    year: '2026',
    tone,
    role: 'Your role here',
    brief:
      'This is a fake sample project so you can see how the folder looks. Replace it with a real project.',
    stack: ['Next.js', 'TypeScript', 'Tailwind'],
    notes: ['First thing you did', 'Second thing you did', 'Third thing you did'],
    stamp: 'Sample',
    receipt: [
      { label: 'Pages', value: 'TBD' },
      { label: 'Languages', value: 'TBD' },
      { label: 'Devices', value: 'TBD' },
    ],
    total: { label: 'Time to launch', value: 'TBD' },
    cover: images[0],
    images,
    links: [
      { label: 'Visit live site', href: 'https://example.com' },
      { label: 'Download app', href: 'https://example.com/app.apk' },
      { label: 'View code', href: 'https://github.com' },
    ],
  }
}

export const WORK: WorkProject[] = [
  sample(1, 'blue', 'Website', 8), // 8 pictures, to test the scrolling
  sample(2, 'orange', 'Mobile app', 4),
  sample(3, 'green', 'Web app', 4),
  sample(4, 'purple', 'Website', 4),
  sample(5, 'red', 'Mobile app', 4),
  sample(6, 'pink', 'Web app', 4),
]