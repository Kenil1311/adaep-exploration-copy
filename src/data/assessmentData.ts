// Assessment Data for 32 Government Entities across the ADEO Assessment Framework

// ============= FRAMEWORK STRUCTURE =============

export interface Pillar {
  id: 'drivers' | 'accelerators' | 'outcomes';
  name: string;
  nameAr?: string;
  description: string;
  color: string;
  categories: Category[];
}

export interface Category {
  id: string;
  name: string;
  pillarId: 'drivers' | 'accelerators' | 'outcomes';
  description: string;
  criteriaIds: string[];
}

export interface Criterion {
  id: string;
  name: string;
  categoryId: string;
  pillarId: 'drivers' | 'accelerators' | 'outcomes';
  description: string;
  weight: number;
  icon: string;
}

export interface Entity {
  id: string;
  name: string;
  nameAr?: string;
  sector: string;
  overallScore: number;
  tier: 'top' | 'high' | 'medium' | 'low';
  criteriaScores: Record<string, number>;
  pillarScores: Record<string, number>;
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  highlights: string;
  executiveSummary?: string;
  emergingTrends?: string[];
}

// ============= FRAMEWORK DEFINITION =============

export const criteria: Criterion[] = [
  // Vision Realization (Drivers)
  { id: 'human-centric-strategy', name: 'Human-Centric Strategy', categoryId: 'vision-realization', pillarId: 'drivers', description: 'Strategies that prioritize citizen and employee needs', weight: 8, icon: 'Users' },
  { id: 'future-readiness', name: 'Future Readiness & Strategic Alignment', categoryId: 'vision-realization', pillarId: 'drivers', description: 'Preparedness for emerging trends and strategic coherence', weight: 9, icon: 'Rocket' },
  { id: 'human-capability', name: 'Human Capability', categoryId: 'vision-realization', pillarId: 'drivers', description: 'Workforce skills, development, and talent management', weight: 8, icon: 'GraduationCap' },
  { id: 'digital-capability', name: 'Digital Capability', categoryId: 'vision-realization', pillarId: 'drivers', description: 'Digital infrastructure and technological readiness', weight: 9, icon: 'Cpu' },
  { id: 'service-delivery', name: 'Service Delivery', categoryId: 'vision-realization', pillarId: 'drivers', description: 'Quality and accessibility of government services', weight: 10, icon: 'Star' },
  
  // Operational Excellence (Drivers)
  { id: 'governance', name: 'Governance', categoryId: 'operational-excellence', pillarId: 'drivers', description: 'Quality of governance structures and decision-making', weight: 8, icon: 'Shield' },
  { id: 'collaboration', name: 'Collaboration', categoryId: 'operational-excellence', pillarId: 'drivers', description: 'Cross-entity cooperation and ecosystem building', weight: 7, icon: 'Handshake' },
  { id: 'organisational-learning', name: 'Organisational Learning', categoryId: 'operational-excellence', pillarId: 'drivers', description: 'Knowledge management and continuous improvement', weight: 7, icon: 'BookOpen' },
  { id: 'communications', name: 'Communications', categoryId: 'operational-excellence', pillarId: 'drivers', description: 'Transparency and stakeholder engagement', weight: 7, icon: 'MessageSquare' },
  { id: 'risk-management', name: 'Risk Management', categoryId: 'operational-excellence', pillarId: 'drivers', description: 'Risk identification and mitigation capabilities', weight: 8, icon: 'AlertTriangle' },
  { id: 'financial-asset-management', name: 'Financial and Asset Management', categoryId: 'operational-excellence', pillarId: 'drivers', description: 'Resource optimization and financial stewardship', weight: 8, icon: 'Wallet' },
  
  // Accelerators
  { id: 'adaptability-innovation', name: 'Adaptability & Innovation', categoryId: 'accelerators', pillarId: 'accelerators', description: 'Culture of innovation and agility in responding to change', weight: 10, icon: 'Lightbulb' },
  
  // Outcomes
  { id: 'sustainable-performance', name: 'Sustainable Performance', categoryId: 'outcomes', pillarId: 'outcomes', description: 'Long-term value creation and sustainable results', weight: 10, icon: 'TrendingUp' },
];

export const categories: Category[] = [
  {
    id: 'vision-realization',
    name: 'Vision Realisation',
    pillarId: 'drivers',
    description: 'Strategic dimensions driving the realization of organizational vision',
    criteriaIds: ['human-centric-strategy', 'future-readiness', 'human-capability', 'digital-capability', 'service-delivery'],
  },
  {
    id: 'operational-excellence',
    name: 'Operational Excellence',
    pillarId: 'drivers',
    description: 'Operational dimensions ensuring effective execution',
    criteriaIds: ['governance', 'collaboration', 'organisational-learning', 'communications', 'risk-management', 'financial-asset-management'],
  },
  {
    id: 'accelerators',
    name: 'Adaptability & Innovation',
    pillarId: 'accelerators',
    description: 'Accelerating factors that enable organizational agility',
    criteriaIds: ['adaptability-innovation'],
  },
  {
    id: 'outcomes',
    name: 'Sustainable Performance',
    pillarId: 'outcomes',
    description: 'Measurable outcomes demonstrating sustainable excellence',
    criteriaIds: ['sustainable-performance'],
  },
];

export const pillars: Pillar[] = [
  {
    id: 'drivers',
    name: 'Drivers',
    description: 'Foundation elements that drive organizational excellence through vision and operations',
    color: '#c9a227',
    categories: categories.filter(c => c.pillarId === 'drivers'),
  },
  {
    id: 'accelerators',
    name: 'Accelerators',
    description: 'Catalytic factors that accelerate excellence through innovation and adaptability',
    color: '#14b8a6',
    categories: categories.filter(c => c.pillarId === 'accelerators'),
  },
  {
    id: 'outcomes',
    name: 'Outcomes',
    description: 'Measurable results demonstrating sustainable and impactful performance',
    color: '#22c55e',
    categories: categories.filter(c => c.pillarId === 'outcomes'),
  },
];

// ============= INTRODUCTION CONTENT =============

export const introContent = {
  hero: {
    title: 'Abu Dhabi Government Excellence Award',
    titleAr: 'جائزة أبوظبي للتميز الحكومي',
    subtitle: 'Celebrating Excellence. Inspiring Progress.',
    year: '2025',
  },
  vision: {
    title: 'The Vision',
    content: 'Establishing a culture of excellence across Abu Dhabi government entities, driving innovation, efficiency, and citizen-centric service delivery to position Abu Dhabi as a global leader in government performance.',
    quote: '"Excellence is not a destination but a continuous journey of improvement and innovation."',
  },
  stats: {
    entities: 39,
    criteria: 13,
    pillars: 3,
    categories: 4,
  },
  awardCategories: [
    { id: 'overall', name: 'Best Government Entity', icon: 'Trophy', description: 'Overall excellence across all dimensions' },
    { id: 'innovation', name: 'Innovation Excellence', icon: 'Lightbulb', description: 'Outstanding innovative practices' },
    { id: 'digital', name: 'Digital Transformation', icon: 'Cpu', description: 'Leadership in digital capability' },
    { id: 'service', name: 'Service Excellence', icon: 'Star', description: 'Outstanding citizen service delivery' },
    { id: 'sustainability', name: 'Sustainable Performance', icon: 'Leaf', description: 'Long-term sustainable results' },
  ],
  journey: {
    phases: [
      { name: 'Assessment', description: '39 entities evaluated across 13 criteria' },
      { name: 'Analysis', description: 'Deep dive into performance patterns' },
      { name: 'Recognition', description: 'Celebrating excellence and identifying growth areas' },
    ],
  },
};

// ============= ENTITY DATA =============

const sectors = [
  'Economic Development',
  'Social Services',
  'Infrastructure',
  'Health & Safety',
  'Education',
  'Environment',
  'Culture & Tourism',
  'Technology',
];

const entityNames = [
  'Rabdan Academy',
  'Sorbonne University Abu Dhabi',
  'Khalifa University',
  'Mohamed Bin Zayed University for Humanities',
  'Department of Government Enablement',
  'Emergencies Crises and Disasters Management Center',
  'Abu Dhabi Public Health Center',
  'Abu Dhabi Arabic Language Center',
  'Institute of Applied Technology',
  'Abu Dhabi Vocational Education and Training Institute',
  'Family Care Authority',
  'Authority Of Social Contribution - Ma\'an',
  'Abu Dhabi Civil Defense Authority',
  'Department of Community Development',
  'Department of Education and Knowledge',
  'Department of Municipalities and Transport',
  'Department of Economic Development',
  'Department of Health',
  'Department of Culture and Tourism',
  'Abu Dhabi Police',
  'Department of Energy',
  'Abu Dhabi Housing Authority',
  'Abu Dhabi Sports Council',
  'Abu Dhabi Centre for Technical and Vocational Education and Training',
  'Abu Dhabi City Municipality',
  'Al Ain City Municipality',
  'Al Dhafra Region Municipality',
  'Integrated Transport Center',
  'Abu Dhabi Quality and Conformity Council',
  'Khalifa Fund For Enterprise Development',
  'Statistics Centre Abu Dhabi',
  'Environment Agency Abu Dhabi',
  'The Zoo & Aquarium Public Institution in Al Ain',
  'Abu Dhabi Social Support Authority',
  'Abu Dhabi Investment Office',
  'Abu Dhabi Agriculture and Food Safety Authority',
  'Abu Dhabi Early Childhood Authority',
  'General Administration of Customs',
];

// Seeded random for consistent data
const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

// Pre-defined scores for realistic distribution (38 entities)
const predefinedScores: number[] = [
  // Top tier (4 entities)
  92.4, 89.7, 87.2, 86.1,
  // High tier (10 entities)
  84.1, 82.5, 81.3, 79.8, 78.2, 76.5, 74.3, 72.1, 71.5, 70.8,
  // Medium tier (16 entities)
  69.8, 68.4, 67.2, 66.1, 65.3, 64.7, 63.2, 62.1, 61.5, 60.3, 59.8, 58.4, 57.2, 56.1, 55.5, 55.2,
  // Low tier (8 entities)
  54.3, 52.8, 51.2, 49.7, 48.3, 46.5, 44.2, 42.8,
];

function generateScore(entityIndex: number, criterionIndex: number): number {
  const baseScore = predefinedScores[entityIndex] || 60;
  const variance = seededRandom(entityIndex * 100 + criterionIndex) * 15 - 7.5;
  return Math.round((baseScore + variance) * 10) / 10;
}

function getTier(score: number): 'top' | 'high' | 'medium' | 'low' {
  if (score >= 85) return 'top';
  if (score >= 70) return 'high';
  if (score >= 55) return 'medium';
  return 'low';
}

function generateStrengths(): string[] {
  const allStrengths = [
    'Strong leadership commitment to excellence',
    'Robust digital infrastructure',
    'High employee engagement scores',
    'Innovative service delivery models',
    'Effective stakeholder communication',
    'Strong data governance framework',
    'Proactive sustainability initiatives',
    'Agile organizational structure',
    'Excellence in cross-entity collaboration',
    'Advanced analytics capabilities',
  ];
  return allStrengths.sort(() => Math.random() - 0.5).slice(0, 3);
}

function generateWeaknesses(): string[] {
  const allWeaknesses = [
    'Legacy systems requiring modernization',
    'Skill gaps in emerging technologies',
    'Limited budget for innovation initiatives',
    'Siloed data management practices',
    'Inconsistent service quality across channels',
    'Slow adoption of new methodologies',
    'Limited cross-departmental integration',
    'Gaps in performance measurement',
  ];
  return allWeaknesses.sort(() => Math.random() - 0.5).slice(0, 2);
}

function generateOpportunities(): string[] {
  const allOpportunities = [
    'AI-driven service automation',
    'Enhanced citizen engagement platforms',
    'Regional best practice adoption',
    'Public-private partnership expansion',
    'Digital twin implementation',
    'Predictive analytics integration',
    'Smart city initiatives participation',
  ];
  return allOpportunities.sort(() => Math.random() - 0.5).slice(0, 2);
}

function generateThreats(): string[] {
  const allThreats = [
    'Cybersecurity vulnerabilities',
    'Talent retention challenges',
    'Rapid technology obsolescence',
    'Changing regulatory landscape',
    'Rising citizen expectations',
    'Budget constraints',
  ];
  return allThreats.sort(() => Math.random() - 0.5).slice(0, 2);
}

function calculatePillarScores(criteriaScores: Record<string, number>): Record<string, number> {
  const pillarScores: Record<string, number> = {};
  
  pillars.forEach(pillar => {
    const pillarCriteria = criteria.filter(c => c.pillarId === pillar.id);
    const scores = pillarCriteria.map(c => criteriaScores[c.id] || 0);
    pillarScores[pillar.id] = scores.length > 0 
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10
      : 0;
  });
  
  return pillarScores;
}

function generateEmergingTrends(sector: string): string[] {
  const trendsBySector: Record<string, string[]> = {
    'Economic Development': [
      'Accelerating digital transformation of business services',
      'Growing demand for sustainable economic practices'
    ],
    'Social Services': [
      'Rising demand for integrated social services',
      'Shift toward digital-first citizen engagement'
    ],
    'Infrastructure': [
      'Smart infrastructure and IoT adoption',
      'Sustainability-driven infrastructure development'
    ],
    'Health & Safety': [
      'Preventive health focus and early intervention',
      'Data-driven public health management'
    ],
    'Education': [
      'Personalized and adaptive learning approaches',
      'Industry-aligned skills development'
    ],
    'Environment': [
      'Climate resilience and carbon neutrality goals',
      'Circular economy and waste reduction initiatives'
    ],
    'Culture & Tourism': [
      'Digital heritage preservation and virtual experiences',
      'Sustainable and experiential tourism growth'
    ],
    'Technology': [
      'AI and automation integration across services',
      'Cybersecurity and data privacy prioritization'
    ],
  };
  return trendsBySector[sector] || [
    'Digital transformation acceleration',
    'Enhanced stakeholder engagement'
  ];
}

export const entities: Entity[] = entityNames.map((name, index) => {
  const criteriaScores: Record<string, number> = {};
  criteria.forEach((c, cIndex) => {
    criteriaScores[c.id] = Math.max(40, Math.min(98, generateScore(index, cIndex)));
  });
  
  const overallScore = predefinedScores[index] || 
    Math.round(Object.values(criteriaScores).reduce((a, b) => a + b, 0) / criteria.length * 10) / 10;

  const pillarScores = calculatePillarScores(criteriaScores);
  const sector = sectors[index % sectors.length];

  return {
    id: `entity-${index + 1}`,
    name,
    sector,
    overallScore,
    tier: getTier(overallScore),
    criteriaScores,
    pillarScores,
    strengths: generateStrengths(),
    weaknesses: generateWeaknesses(),
    opportunities: generateOpportunities(),
    threats: generateThreats(),
    highlights: `${name} has demonstrated ${getTier(overallScore) === 'top' ? 'exceptional' : getTier(overallScore) === 'high' ? 'strong' : getTier(overallScore) === 'medium' ? 'moderate' : 'developing'} performance across key excellence criteria.`,
    executiveSummary: "The entity shows developing maturity, with outcomes outpacing underlying capabilities. Performance intent is clear, but consistency and depth of execution need strengthening.",
    emergingTrends: generateEmergingTrends(sector),
  };
});

// Sort entities by score for consistent tier grouping
entities.sort((a, b) => b.overallScore - a.overallScore);

// Add specific data for Abu Dhabi Social Support Authority
const socialSupportAuthority = entities.find(e => e.name === 'Abu Dhabi Social Support Authority');
if (socialSupportAuthority) {
  socialSupportAuthority.executiveSummary = "Abu Dhabi Social Support Authority shows developing maturity, with stronger outcomes than enabling capabilities. Effective stakeholder communication supports service impact, while accelerators require strengthening to sustain performance. Focused investment can translate intent into consistent, scalable results.";
  socialSupportAuthority.emergingTrends = [
    "Rising demand for integrated social services",
    "Shift toward digital-first citizen engagement"
  ];
  socialSupportAuthority.opportunities = [
    "Public-private partnership expansion",
    "Scale stakeholder communication through digital and cross-entity integration"
  ];
  socialSupportAuthority.threats = [
    "Service fragmentation across entities",
    "Capability strain from increasing beneficiary complexity"
  ];
}

// ============= TIER DESCRIPTIONS =============

export const tierDescriptions = {
  top: {
    title: 'Excellence Leaders',
    range: '85-100',
    description: 'Entities demonstrating world-class performance and setting benchmarks for government excellence.',
    color: 'tier-top',
    insights: 'These entities show consistent excellence across all dimensions with innovative practices that can be replicated across government.',
  },
  high: {
    title: 'High Performers',
    range: '70-84',
    description: 'Strong performers with established excellence practices and continuous improvement culture.',
    color: 'tier-high',
    insights: 'These entities demonstrate solid foundations with opportunities to elevate to top-tier through targeted improvements.',
  },
  medium: {
    title: 'Developing Capability',
    range: '55-69',
    description: 'Entities with foundational capabilities and clear improvement trajectories.',
    color: 'tier-medium',
    insights: 'These entities show potential with specific areas requiring focused development and capability building.',
  },
  low: {
    title: 'Emerging Performance',
    range: '40-54',
    description: 'Entities in early stages of excellence journey requiring comprehensive support.',
    color: 'tier-low',
    insights: 'These entities require structured intervention and capability development programs to accelerate maturity.',
  },
};

// ============= JURY QUESTIONS =============

export const juryQuestions = [
  { question: "What is the overall maturity distribution across all 38 entities?", target: 'overview', keywords: ['maturity', 'distribution', 'overall'] },
  { question: "Which entities show the highest innovation scores?", target: 'criterion', targetId: 'adaptability-innovation', keywords: ['innovation', 'highest'] },
  { question: "How does digital capability correlate with service excellence?", target: 'comparison', targetIds: ['digital-capability', 'service-delivery'], keywords: ['digital', 'service'] },
  { question: "What are the common strengths across top performers?", target: 'tier', targetId: 'top', keywords: ['strengths', 'top'] },
  { question: "Which criteria show the most variance across entities?", target: 'analysis', keywords: ['variance', 'criteria'] },
  { question: "How do Economic Development entities compare to Health sector?", target: 'sector-comparison', keywords: ['economic', 'health', 'compare'] },
  { question: "What improvement opportunities exist for medium performers?", target: 'tier', targetId: 'medium', keywords: ['improvement', 'medium'] },
  { question: "Which entities have the strongest governance?", target: 'criterion', targetId: 'governance', keywords: ['governance', 'strongest'] },
  { question: "How is sustainable performance distributed across tiers?", target: 'criterion', targetId: 'sustainable-performance', keywords: ['sustainable', 'performance'] },
  { question: "What differentiates top performers from high performers?", target: 'tier-comparison', targetIds: ['top', 'high'], keywords: ['top', 'high', 'differentiates'] },
  { question: "Which entities excel in collaboration?", target: 'criterion', targetId: 'collaboration', keywords: ['collaboration', 'excel'] },
  { question: "How prepared are entities for future challenges?", target: 'criterion', targetId: 'future-readiness', keywords: ['future', 'prepared', 'readiness'] },
  { question: "What are the critical success factors for excellence?", target: 'analysis', keywords: ['success', 'factors', 'excellence'] },
  { question: "Which areas require the most immediate attention?", target: 'analysis', keywords: ['attention', 'immediate', 'areas'] },
  { question: "How do pillar scores vary across entities?", target: 'pillars', keywords: ['pillar', 'vary', 'scores'] },
  { question: "Show me the Department of Health performance", target: 'entity', targetId: 'entity-2', keywords: ['department of health'] },
  { question: "Compare Drivers pillar across top performers", target: 'pillar', targetId: 'drivers', keywords: ['drivers', 'pillar'] },
  { question: "What is the Accelerators performance overview?", target: 'pillar', targetId: 'accelerators', keywords: ['accelerators'] },
  { question: "Navigate to Abu Dhabi Digital Authority", target: 'entity', targetId: 'entity-8', keywords: ['digital authority'] },
  { question: "Show risk management scores", target: 'criterion', targetId: 'risk-management', keywords: ['risk', 'management'] },
];

// ============= PERSPECTIVES =============

export const perspectives = [
  { id: 'entities', name: 'Entity Galaxy', icon: 'Globe', description: 'Explore entities by performance tier' },
  { id: 'framework', name: 'Framework View', icon: 'Layers', description: 'Navigate the assessment framework' },
  { id: 'pillars', name: 'Pillar Analysis', icon: 'Columns', description: 'Deep dive into pillars' },
  { id: 'comparison', name: 'Comparisons', icon: 'GitCompare', description: 'Compare entities and criteria' },
];

// ============= HELPER FUNCTIONS =============

export function getEntityById(id: string): Entity | undefined {
  return entities.find(e => e.id === id);
}

export function getCriterionById(id: string): Criterion | undefined {
  return criteria.find(c => c.id === id);
}

export function getEntitiesByTier(tier: 'top' | 'high' | 'medium' | 'low'): Entity[] {
  return entities.filter(e => e.tier === tier);
}

export function getCriteriaByPillar(pillarId: string): Criterion[] {
  return criteria.filter(c => c.pillarId === pillarId);
}

export function getCriteriaByCategory(categoryId: string): Criterion[] {
  return criteria.filter(c => c.categoryId === categoryId);
}

export function getTopPerformersForCriterion(criterionId: string, count: number = 5): Entity[] {
  return [...entities]
    .sort((a, b) => (b.criteriaScores[criterionId] || 0) - (a.criteriaScores[criterionId] || 0))
    .slice(0, count);
}

export function getBottomPerformersForCriterion(criterionId: string, count: number = 5): Entity[] {
  return [...entities]
    .sort((a, b) => (a.criteriaScores[criterionId] || 0) - (b.criteriaScores[criterionId] || 0))
    .slice(0, count);
}
