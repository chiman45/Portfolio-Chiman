/** Toolkit data. Add a tech by appending to a category's `items`. */
export interface Tech {
  id: string
  name: string
  note: string
}
export interface StackCategory {
  id: string
  code: string
  name: string
  items: Tech[]
}

const t = (name: string, note: string): Tech => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, note })

export const stack: StackCategory[] = [
  {
    id: 'ai',
    code: 'A',
    name: 'AI / Machine Learning',
    items: [
      t('Python', 'Primary language for models, pipelines and backend services.'),
      t('PyTorch', 'Training and fine-tuning deep learning models.'),
      t('TensorFlow', 'Model building and deployment-ready inference.'),
      t('RAG', 'Retrieval-augmented generation grounded in source documents.'),
      t('LLMs', 'Prompting, tool use and integration of large language models.'),
      t('Vector Databases', 'Embedding storage and similarity search for retrieval.'),
      t('Agentic AI', 'Multi-step agents that plan, call tools and act.'),
      t('LangChain', 'Composing LLM calls, tools and retrieval into pipelines.'),
      t('LangGraph', 'Stateful, graph-based orchestration for multi-step agents.'),
    ],
  },
  {
    id: 'backend',
    code: 'B',
    name: 'Backend',
    items: [
      t('FastAPI', 'Typed, async Python APIs for AI services.'),
      t('Node.js', 'Event-driven services and real-time backends.'),
      t('Express', 'Lean HTTP APIs and middleware on Node.'),
      t('PostgreSQL', 'Relational data modelling for production systems.'),
      t('MongoDB', 'Document storage for flexible, evolving schemas.'),
      t('MySQL', 'Relational storage for transactional workloads.'),
    ],
  },
  {
    id: 'frontend',
    code: 'F',
    name: 'Frontend',
    items: [
      t('React', 'Component-driven interfaces and application state.'),
      t('Vite', 'Fast builds and a tight development loop.'),
      t('JavaScript', 'The language of the web, front to back.'),
      t('Tailwind CSS', 'Utility-first styling for consistent UI systems.'),
    ],
  },
  {
    id: 'devops',
    code: 'D',
    name: 'DevOps / Infrastructure',
    items: [
      t('Docker', 'Reproducible containers from laptop to server.'),
      t('Kubernetes', 'Orchestrating and scaling containerised services.'),
      t('Terraform', 'Infrastructure defined and versioned as code.'),
      t('AWS', 'Cloud compute, storage and networking.'),
      t('Git', 'Version control and collaborative workflows.'),
    ],
  },
]
