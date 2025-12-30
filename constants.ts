import { Prediction, Category } from './types';

export const SEED_PREDICTIONS: Prediction[] = [
  // Work & Economy
  {
    id: 'work-1',
    title: 'Autonomous Admin Agents',
    description: 'AI agents handle scheduling, financial analysis, and contract negotiation autonomously.',
    year: 2026,
    category: Category.WORK,
    impactLevel: 'High',
    tags: ['Productivity', 'Automation', 'White-collar'],
  },
  {
    id: 'work-2',
    title: 'Universal Basic Income Pilots',
    description: 'Governments launch large-scale UBI pilots to address AI-driven labor displacement.',
    year: 2028,
    category: Category.WORK,
    impactLevel: 'Transformative',
    tags: ['Economy', 'Policy', 'Welfare'],
  },
  
  // Entertainment
  {
    id: 'ent-1',
    title: 'Instant Game Generation',
    description: 'Fully playable, complex game environments created in minutes with near-human NPCs.',
    year: 2027,
    category: Category.ENTERTAINMENT,
    impactLevel: 'High',
    tags: ['Gaming', 'Generative AI', 'NPCs'],
  },
  {
    id: 'ent-2',
    title: 'Hyperrealistic Custom Dramas',
    description: 'Viewers generate custom movies or anime series on demand based on personal preferences.',
    year: 2029,
    category: Category.ENTERTAINMENT,
    impactLevel: 'Transformative',
    tags: ['Film', 'Personalization', 'Streaming'],
  },

  // Education & Health
  {
    id: 'edu-1',
    title: 'Adaptive AI Tutors',
    description: 'Personalized AI tutors become standard in schools, adapting lessons in real-time.',
    year: 2026,
    category: Category.HEALTH,
    impactLevel: 'High',
    tags: ['Education', 'EdTech', 'Personalization'],
  },
  {
    id: 'health-1',
    title: 'Robotic Surgery & Micro-factories',
    description: 'Hospitals print prosthetics in hours; AGI-guided remote surgeries reach remote areas.',
    year: 2030,
    category: Category.HEALTH,
    impactLevel: 'Transformative',
    tags: ['Healthcare', 'Robotics', '3D Printing'],
  },

  // Society
  {
    id: 'soc-1',
    title: 'AI Companions',
    description: 'Lifelike AI companions offering friendship, adopting personas of fictional characters.',
    year: 2027,
    category: Category.SOCIETY,
    impactLevel: 'Medium',
    tags: ['Social', 'Relationships', 'Mental Health'],
  },
  {
    id: 'soc-2',
    title: 'Autonomous Traffic Grid',
    description: 'Driverless fleets coordinate to eliminate traffic in megacities.',
    year: 2028,
    category: Category.SOCIETY,
    impactLevel: 'High',
    tags: ['Transportation', 'Smart Cities', 'Autonomous Vehicles'],
  },

  // Ethics
  {
    id: 'eth-1',
    title: 'Algorithmic Warfare',
    description: 'A "battle of algorithms" between cybercriminals and law enforcement AI countermeasures.',
    year: 2026,
    category: Category.ETHICS,
    impactLevel: 'High',
    tags: ['Cybersecurity', 'Crime', 'Security'],
  },
  {
    id: 'eth-2',
    title: 'Predictive Surveillance',
    description: 'AI surveillance predicting protests or social unrest, raising "population control" fears.',
    year: 2029,
    category: Category.ETHICS,
    impactLevel: 'High',
    tags: ['Privacy', 'Surveillance', 'Human Rights'],
  }
];

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.WORK]: 'text-blue-700 border-blue-200 bg-blue-50',
  [Category.ENTERTAINMENT]: 'text-purple-700 border-purple-200 bg-purple-50',
  [Category.HEALTH]: 'text-emerald-700 border-emerald-200 bg-emerald-50',
  [Category.SOCIETY]: 'text-amber-700 border-amber-200 bg-amber-50',
  [Category.ETHICS]: 'text-rose-700 border-rose-200 bg-rose-50',
};