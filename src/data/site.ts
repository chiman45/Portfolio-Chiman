/**
 * Global site content. Edit this file to update identity, links and copy.
 * Anything marked TODO is a placeholder you should replace before deploying.
 */
export const site = {
  name: 'Chiman Esda',
  unit: 'CHIMAN-01',
  roles: ['AI Engineer', 'Developer', 'Founder'],
  tagline: 'Turning complex ideas into intelligent products, scalable systems and real-world solutions.',
  positioning:
    "I don't just write code. I build systems, experiment with ideas and turn ambitious problems into working technology.",

  // TODO: replace with your real contact details / profile URLs.
  email: 'your-email@example.com',
  links: {
    linkedin: 'https://www.linkedin.com/',
    github: 'https://github.com/chiman45',
  },

  telemetry: [
    { key: 'LOCATION', value: 'INDIA' },
    { key: 'SPECIALIZATION', value: 'AI / FULL STACK / ROBOTICS' },
    { key: 'STATUS', value: 'BUILDING SOMETHING NEW' },
    { key: 'UNIT', value: 'CHIMAN-01' },
  ],

  focus: ['AI Systems & Agents', 'Full-Stack Products', 'Robotics & Hardware'],
} as const

export const sections = [
  { id: 'top', label: 'Home', code: '01' },
  { id: 'about', label: 'About', code: '02' },
  { id: 'projects', label: 'Projects', code: '03' },
  { id: 'experience', label: 'Experience', code: '04' },
  { id: 'stack', label: 'Stack', code: '05' },
  { id: 'contact', label: 'Contact', code: '06' },
] as const

export type SectionId = (typeof sections)[number]['id']

export const about = {
  paragraphs: [
    "I'm Chiman, an engineering student, developer and founder passionate about building technology that solves actual problems.",
    'From experimenting with robotics and competing in hackathons to developing AI-powered products and working on government technology initiatives, I enjoy taking ideas from concepts to real implementations.',
    "I believe the best engineers don't just understand technology. They understand the problems worth solving.",
  ],
  stats: [
    { value: 2, suffix: '+', label: 'Years building projects' },
    { value: 8, suffix: 'x', label: 'Hackathon winner' },
    { value: 3, suffix: '', label: 'International clients' },
    { value: 15, prefix: 'TOP ', suffix: '', label: 'National-level hackathon finalist' },
  ],
}
