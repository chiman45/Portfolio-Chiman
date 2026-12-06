/** Timeline entries for "Proof of Execution". Add a `when` string if you want dates shown. */
export interface Achievement {
  tag: string
  title: string
  detail: string
  when?: string
}

export const achievements: Achievement[] = [
  {
    tag: 'Hackathon / National',
    title: 'NXP national-level hackathon finalist',
    detail: 'Top 15 among approximately 5,500 participants.',
  },
  {
    tag: 'Robotics',
    title: 'Robotics competitions',
    detail: 'Robotics competitions and regional achievements.',
  },
  {
    tag: 'Pitch',
    title: 'Pitchathon — first place',
    detail: 'First place at the NIT Bhopal eSummit Pitchathon.',
  },
  {
    tag: 'Hackathons',
    title: '8x hackathon winner',
    detail: 'A repeat record of shipping working builds against the clock.',
  },
  {
    tag: 'Clients',
    title: 'International client collaborations',
    detail: 'Delivered work for clients outside India.',
  },
  {
    tag: 'GovTech',
    title: 'Government technology initiatives',
    detail: 'Project initiatives built for public-sector use.',
  },
]
