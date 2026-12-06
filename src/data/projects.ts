/**
 * Project case studies. To add a project, append an object to `projects`.
 * - `art` picks the illustration (see components/projects/Artwork.tsx).
 * - `github`: the project's repository URL. Left empty, the GitHub button falls back to the profile
 *   URL in site.ts (`links.github`).
 * - `live` is optional: the link only renders when a URL is set.
 * Keep claims factual: no invented metrics, user counts or client names.
 */
export type ArtKey = 'botweave' | 'janmitra' | 'brts' | 'deploy' | 'robotics' | 'experiments'

export interface Project {
  id: string
  title: string
  kind: string
  description: string
  stack: string[]
  problem: string
  solution: string
  highlights: string[]
  art: ArtKey
  tone: 'accent' | 'fog' | 'coal'
  github?: string
  live?: string
}

export const projects: Project[] = [
  {
    id: 'botweave',
    title: 'Botweave',
    kind: 'AI Platform / No-Code',
    description: 'An AI-powered no-code platform for creating WhatsApp and IVR agents.',
    stack: ['LLMs', 'RAG', 'FastAPI', 'React', 'PostgreSQL', 'Vector DB'],
    problem:
      'Businesses want conversational automation on the channels their customers already use, but building WhatsApp and voice agents normally takes an engineering team.',
    solution:
      'A visual builder where a team configures an agent, connects its documents and data, and deploys it to WhatsApp or an IVR line without writing code.',
    highlights: [
      'AI-powered conversational agents',
      'RAG-based document question answering',
      'Live database connectivity',
      'Automated workflows',
      'Voice-based interactions',
      'Business automation',
    ],
    art: 'botweave',
    tone: 'accent',
    github: 'https://github.com/chiman45/BotWeave',
    live: '',
  },
  {
    id: 'janmitra',
    title: 'Janmitra',
    kind: 'GovTech / AI Assistant',
    description:
      'Government-focused AI assistant designed to provide document-grounded information and public-service guidance.',
    stack: ['Python', 'RAG', 'Hybrid Search', 'Reranking', 'LLMs', 'FastAPI'],
    problem:
      'Public-service information is spread across long official documents in several languages, which makes accurate answers hard for citizens to find.',
    solution:
      'A retrieval pipeline that searches the source documents across languages and answers only from what it retrieves, so guidance stays grounded in the official text.',
    highlights: [
      'RAG architecture',
      'Multilingual document retrieval',
      'Hybrid search',
      'Reranking',
      'Document-grounded responses',
    ],
    art: 'janmitra',
    tone: 'fog',
    github: 'https://github.com/chiman45/Janmitra',
    live: '',
  },
  {
    id: 'brts-raipur',
    title: 'BRTS Raipur',
    kind: 'Civic Tech / Mobility',
    description: 'An intelligent bus tracking application initiative.',
    stack: ['React', 'Node.js', 'Maps', 'Real-time'],
    problem:
      'Commuters have little visibility into where a bus is or when it will arrive, which makes public transport harder to rely on.',
    solution:
      'A tracking application that brings live bus positions and route information to riders in one accessible interface.',
    highlights: [
      'Real-time transportation experience',
      'Public transportation accessibility',
      'Government collaboration and project acceptance',
    ],
    art: 'brts',
    tone: 'coal',
    github: '',
    live: '',
  },
  {
    id: 'auto-deployment',
    title: 'Auto Deployment',
    kind: 'DevOps / CI-CD Toolkit',
    description:
      'An AI-powered deployment toolkit for AWS ECS that ships any Dockerized app with a single command.',
    stack: ['Python', 'AWS ECS Fargate', 'Docker', 'MCP', 'boto3', 'SQLite'],
    problem:
      'Getting a container onto ECS means validating configs, building and pushing images, wiring a load balancer and services, then watching for failures, with many manual steps where a deploy can go wrong.',
    solution:
      'A CLI that runs the whole pipeline in one command, plus an MCP plugin that lets an AI assistant validate, diagnose and deploy through natural language. A failed health check rolls back to the last known-good state.',
    highlights: [
      'Single-command deploys to ECS Fargate',
      'MCP plugin for natural-language deploy and diagnosis',
      'Static validation of Dockerfiles and K8s manifests',
      'Automatic rollback on failed health checks',
      'Deploy history with snapshot rollback',
      'ECS auto-diagnostics from events and logs',
    ],
    art: 'deploy',
    tone: 'accent',
    github: 'https://github.com/chiman45/Auto-Deployment',
  },
  {
    id: 'robotics',
    title: 'Robotics & Hardware',
    kind: 'Hardware / Prototyping',
    description: 'Robotics experiments, hardware projects and engineering prototypes.',
    stack: ['Embedded', 'Sensors', 'Actuators', 'Python', 'C/C++'],
    problem:
      'Software alone only goes so far. Some ideas have to be proven on real hardware, with real sensors, motors and constraints.',
    solution:
      'Hands-on builds that take a mechanism from a sketch to a working prototype, tested in competitions and on the bench.',
    highlights: ['Robotics competition builds', 'Hardware prototypes', 'Sensor and actuator integration'],
    art: 'robotics',
    tone: 'fog',
    github: '',
  },
  {
    id: 'experiments',
    title: 'Experimental Builds',
    kind: 'R&D / Hackathons',
    description: 'A collection of AI agents, automation systems, hackathon projects and technical experiments.',
    stack: ['Agentic AI', 'Automation', 'LLMs', 'Docker', 'AWS'],
    problem:
      'New technology is easiest to understand by building with it, quickly, under real constraints like a hackathon clock.',
    solution:
      'A running lab of small systems: agents, automations and prototypes that test an idea fast and feed what works into larger products.',
    highlights: ['AI agents', 'Automation systems', 'Hackathon projects', 'Technical experiments'],
    art: 'experiments',
    tone: 'coal',
    github: '',
  },
]
