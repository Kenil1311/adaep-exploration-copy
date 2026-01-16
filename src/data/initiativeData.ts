// Initiative Awards Data for Collaborative Initiatives Excellence Awards

import { entities } from './assessmentData';

// ============= INITIATIVE AWARD TYPES =============

export type InitiativeAwardType = 
  | 'strategic-impact'      // Strategic Impact Initiative Award
  | 'digital-ai'            // Digital / AI Initiative Award
  | 'community-family';     // Community and Family Impact Initiative Award

export type InitiativePerspective = 'strategic-impact' | 'digital-ai' | 'community-family';

// ============= EVALUATION CRITERIA =============

export interface InitiativeCriterion {
  id: string;
  name: string;
  awardType: InitiativeAwardType;
  description: string;
  subCriteria: string[];
  weight: number;
}

// Strategic Impact Criteria
export const strategicImpactCriteria: InitiativeCriterion[] = [
  {
    id: 'strategic-implementation',
    name: 'Successful Implementation',
    awardType: 'strategic-impact',
    description: 'How successfully the initiative was implemented',
    subCriteria: ['Budget & Timeline', 'Realised Benefits', 'Future Benefits'],
    weight: 50,
  },
  {
    id: 'strategic-impact',
    name: 'Impact',
    awardType: 'strategic-impact',
    description: 'The initiative has had a positive impact on Abu Dhabi and its people and/or the government',
    subCriteria: ['Impact Size', 'Impact Evidence & Scope'],
    weight: 50,
  },
];

// Digital / AI Criteria
export const digitalAiCriteria: InitiativeCriterion[] = [
  {
    id: 'digital-innovation',
    name: 'Innovation',
    awardType: 'digital-ai',
    description: 'How innovative was the initiative',
    subCriteria: [],
    weight: 33,
  },
  {
    id: 'digital-implementation',
    name: 'Successful Implementation',
    awardType: 'digital-ai',
    description: 'How successfully the initiative was implemented',
    subCriteria: ['Budget & Timeline', 'Realised Benefits', 'Future Benefits'],
    weight: 34,
  },
  {
    id: 'digital-impact',
    name: 'Impact',
    awardType: 'digital-ai',
    description: 'The initiative has had a positive impact on Abu Dhabi and its people and/or the government',
    subCriteria: ['Impact Size', 'Impact Evidence & Scope'],
    weight: 33,
  },
];

// Community and Family Criteria
export const communityFamilyCriteria: InitiativeCriterion[] = [
  {
    id: 'community-innovation',
    name: 'Innovation',
    awardType: 'community-family',
    description: 'How innovative was the initiative',
    subCriteria: [],
    weight: 33,
  },
  {
    id: 'community-implementation',
    name: 'Successful Implementation',
    awardType: 'community-family',
    description: 'How successfully the initiative was implemented',
    subCriteria: ['Budget & Timeline', 'Realised Benefits', 'Future Benefits'],
    weight: 34,
  },
  {
    id: 'community-impact',
    name: 'Impact',
    awardType: 'community-family',
    description: 'The initiative has had a positive impact on the community',
    subCriteria: ['Impact Size', 'Impact Evidence & Scope'],
    weight: 33,
  },
];

export const allInitiativeCriteria = {
  'strategic-impact': strategicImpactCriteria,
  'digital-ai': digitalAiCriteria,
  'community-family': communityFamilyCriteria,
};

// ============= INITIATIVE INTERFACE =============

export interface Initiative {
  id: string;
  name: string;
  description: string;
  awardType: InitiativeAwardType;
  leadEntity: string;              // Entity ID
  collaboratingEntities: string[]; // Array of Entity IDs
  overallScore: number;
  criteriaScores: Record<string, number>;
  subCriteriaScores: Record<string, Record<string, number>>;
  // Metadata
  scope: string;
  startDate: string;
  endDate: string;
  budget: string;
  budgetUtilization: number; // percentage
  benefitsRealized: string[];
  futureBenefits: string[];
  impactSize: 'Small' | 'Medium' | 'Large' | 'Transformational';
  impactEvidence: string;
  impactScope: string;
  keyAchievements: string[];
  challenges: string[];
}

// ============= AWARD TYPE INFO =============

export const awardTypeInfo = {
  'strategic-impact': {
    name: 'Strategic Impact Initiative Award',
    shortName: 'Strategic Impact',
    description: 'Recognizes initiatives that have successfully delivered strategic outcomes with measurable impact on Abu Dhabi',
    color: '#c9a227', // Gold
    icon: 'Target',
  },
  'digital-ai': {
    name: 'Digital / AI Initiative Award',
    shortName: 'Digital / AI',
    description: 'Celebrates innovative digital and AI-driven initiatives that transform government services',
    color: '#14b8a6', // Teal
    icon: 'Cpu',
  },
  'community-family': {
    name: 'Community and Family Impact Initiative Award',
    shortName: 'Community & Family',
    description: 'Honors initiatives that have positively impacted communities and families across Abu Dhabi',
    color: '#a855f7', // Purple
    icon: 'Heart',
  },
};

// ============= DUMMY INITIATIVE DATA =============

// Get random entities for collaboration
const getRandomEntities = (count: number, exclude?: string): string[] => {
  const availableEntities = entities.filter(e => e.id !== exclude);
  const shuffled = [...availableEntities].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(e => e.id);
};

// Seeded random for consistent scores
const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const generateInitiativeScore = (baseScore: number, seed: number, variance: number = 10): number => {
  const variation = (seededRandom(seed) - 0.5) * variance * 2;
  return Math.round(Math.max(40, Math.min(98, baseScore + variation)) * 10) / 10;
};

export const initiatives: Initiative[] = [
  // ============= STRATEGIC IMPACT INITIATIVES =============
  {
    id: 'initiative-1',
    name: 'Unified Government Services Platform',
    description: 'A comprehensive digital platform integrating services from multiple government entities, providing citizens with seamless access to over 500 government services through a single portal.',
    awardType: 'strategic-impact',
    leadEntity: 'entity-5', // Department of Government Enablement
    collaboratingEntities: ['entity-16', 'entity-17', 'entity-18', 'entity-20'],
    overallScore: 91.2,
    criteriaScores: {
      'strategic-implementation': 92.5,
      'strategic-impact': 89.8,
    },
    subCriteriaScores: {
      'strategic-implementation': { 'Budget & Timeline': 94.0, 'Realised Benefits': 91.5, 'Future Benefits': 92.0 },
      'strategic-impact': { 'Impact Size': 90.5, 'Impact Evidence & Scope': 89.0 },
    },
    scope: 'Emirate-wide government service integration',
    startDate: '2022-01-15',
    endDate: '2024-06-30',
    budget: 'AED 45 Million',
    budgetUtilization: 94,
    benefitsRealized: [
      'Reduced service delivery time by 65%',
      'Increased citizen satisfaction to 94%',
      '2.3 million transactions processed monthly',
    ],
    futureBenefits: [
      'AI-powered service recommendations',
      'Predictive service delivery',
      'Cross-emirate integration',
    ],
    impactSize: 'Transformational',
    impactEvidence: 'Independent audit confirmed 65% reduction in processing times and 40% cost savings',
    impactScope: 'All Abu Dhabi residents and businesses',
    keyAchievements: ['First integrated platform of its kind in GCC', 'Won international e-governance award'],
    challenges: ['Legacy system integration', 'Data standardization across entities'],
  },
  {
    id: 'initiative-2',
    name: 'Abu Dhabi Economic Resilience Program',
    description: 'Multi-entity initiative to strengthen economic resilience through diversified investment strategies, SME support programs, and strategic sector development.',
    awardType: 'strategic-impact',
    leadEntity: 'entity-17', // Department of Economic Development
    collaboratingEntities: ['entity-30', 'entity-35'],
    overallScore: 87.6,
    criteriaScores: {
      'strategic-implementation': 85.2,
      'strategic-impact': 90.0,
    },
    subCriteriaScores: {
      'strategic-implementation': { 'Budget & Timeline': 82.5, 'Realised Benefits': 86.5, 'Future Benefits': 86.5 },
      'strategic-impact': { 'Impact Size': 91.5, 'Impact Evidence & Scope': 88.5 },
    },
    scope: 'Economic diversification and resilience building',
    startDate: '2021-09-01',
    endDate: '2024-12-31',
    budget: 'AED 120 Million',
    budgetUtilization: 88,
    benefitsRealized: [
      '15,000 new SMEs supported',
      'AED 2.1 billion in new investments attracted',
      '12% increase in non-oil GDP contribution',
    ],
    futureBenefits: [
      'Sustainable economic growth trajectory',
      'Reduced dependency on oil revenues',
      'Innovation ecosystem development',
    ],
    impactSize: 'Transformational',
    impactEvidence: 'World Bank recognized Abu Dhabi economic diversification progress',
    impactScope: 'All economic sectors in Abu Dhabi',
    keyAchievements: ['Record FDI inflows', 'SME survival rate improved by 30%'],
    challenges: ['Global economic uncertainties', 'Sector-specific skill shortages'],
  },
  {
    id: 'initiative-3',
    name: 'Integrated Healthcare Network',
    description: 'Establishment of interconnected healthcare facilities with shared patient records, telemedicine capabilities, and coordinated emergency response systems.',
    awardType: 'strategic-impact',
    leadEntity: 'entity-18', // Department of Health
    collaboratingEntities: ['entity-7', 'entity-6'],
    overallScore: 85.4,
    criteriaScores: {
      'strategic-implementation': 84.8,
      'strategic-impact': 86.0,
    },
    subCriteriaScores: {
      'strategic-implementation': { 'Budget & Timeline': 83.0, 'Realised Benefits': 85.5, 'Future Benefits': 85.8 },
      'strategic-impact': { 'Impact Size': 87.5, 'Impact Evidence & Scope': 84.5 },
    },
    scope: 'Healthcare system integration across Abu Dhabi',
    startDate: '2022-03-01',
    endDate: '2024-09-30',
    budget: 'AED 85 Million',
    budgetUtilization: 91,
    benefitsRealized: [
      'Emergency response time reduced by 40%',
      '98% patient record accessibility',
      '500,000+ telemedicine consultations',
    ],
    futureBenefits: [
      'Predictive health analytics',
      'Personalized treatment pathways',
      'AI-assisted diagnostics',
    ],
    impactSize: 'Large',
    impactEvidence: 'Healthcare quality metrics improved across all indicators',
    impactScope: 'All healthcare facilities and patients in Abu Dhabi',
    keyAchievements: ['Zero patient data breaches', 'International healthcare accreditation'],
    challenges: ['Medical staff training', 'Interoperability standards'],
  },
  {
    id: 'initiative-4',
    name: 'Sustainable Infrastructure Masterplan',
    description: 'Long-term infrastructure development plan incorporating sustainable design principles, smart city technologies, and climate resilience measures.',
    awardType: 'strategic-impact',
    leadEntity: 'entity-16', // Department of Municipalities and Transport
    collaboratingEntities: ['entity-21', 'entity-28', 'entity-32'],
    overallScore: 82.8,
    criteriaScores: {
      'strategic-implementation': 80.5,
      'strategic-impact': 85.0,
    },
    subCriteriaScores: {
      'strategic-implementation': { 'Budget & Timeline': 78.5, 'Realised Benefits': 81.0, 'Future Benefits': 82.0 },
      'strategic-impact': { 'Impact Size': 86.5, 'Impact Evidence & Scope': 83.5 },
    },
    scope: 'Emirate-wide infrastructure development',
    startDate: '2021-01-01',
    endDate: '2025-12-31',
    budget: 'AED 250 Million',
    budgetUtilization: 76,
    benefitsRealized: [
      '25% reduction in carbon footprint',
      'Smart traffic systems in 3 major zones',
      'Green building certifications for 150+ projects',
    ],
    futureBenefits: [
      'Net-zero infrastructure by 2050',
      'Smart city ecosystem',
      'Resilient urban planning',
    ],
    impactSize: 'Transformational',
    impactEvidence: 'UN-Habitat recognized as best practice in sustainable urban development',
    impactScope: 'All infrastructure projects in Abu Dhabi',
    keyAchievements: ['First carbon-neutral government building', 'Smart mobility pilot success'],
    challenges: ['Long-term investment requirements', 'Technology evolution'],
  },
  {
    id: 'initiative-5',
    name: 'Public Safety Intelligence Network',
    description: 'Integrated public safety system combining police, civil defense, and emergency services with advanced analytics and real-time coordination capabilities.',
    awardType: 'strategic-impact',
    leadEntity: 'entity-20', // Abu Dhabi Police
    collaboratingEntities: ['entity-13', 'entity-6'],
    overallScore: 88.9,
    criteriaScores: {
      'strategic-implementation': 90.2,
      'strategic-impact': 87.5,
    },
    subCriteriaScores: {
      'strategic-implementation': { 'Budget & Timeline': 91.5, 'Realised Benefits': 89.5, 'Future Benefits': 89.5 },
      'strategic-impact': { 'Impact Size': 88.5, 'Impact Evidence & Scope': 86.5 },
    },
    scope: 'Emirate-wide public safety integration',
    startDate: '2022-06-01',
    endDate: '2024-03-31',
    budget: 'AED 65 Million',
    budgetUtilization: 96,
    benefitsRealized: [
      'Crime rate reduced by 22%',
      'Emergency response time improved by 35%',
      'Cross-agency coordination improved by 80%',
    ],
    futureBenefits: [
      'Predictive policing capabilities',
      'AI-enhanced surveillance',
      'Automated incident response',
    ],
    impactSize: 'Large',
    impactEvidence: 'Abu Dhabi ranked safest city globally for third consecutive year',
    impactScope: 'All residents and visitors in Abu Dhabi',
    keyAchievements: ['Zero major security incidents during international events', 'Award for innovation in public safety'],
    challenges: ['Privacy considerations', 'Technology integration complexity'],
  },

  // ============= DIGITAL / AI INITIATIVES =============
  {
    id: 'initiative-6',
    name: 'AI-Powered Citizen Services Hub',
    description: 'Revolutionary AI platform that automates citizen service requests, provides intelligent recommendations, and enables natural language interactions across all government services.',
    awardType: 'digital-ai',
    leadEntity: 'entity-5', // Department of Government Enablement
    collaboratingEntities: ['entity-31', 'entity-14'],
    overallScore: 93.5,
    criteriaScores: {
      'digital-innovation': 96.0,
      'digital-implementation': 91.5,
      'digital-impact': 93.0,
    },
    subCriteriaScores: {
      'digital-implementation': { 'Budget & Timeline': 90.5, 'Realised Benefits': 92.0, 'Future Benefits': 92.0 },
      'digital-impact': { 'Impact Size': 94.5, 'Impact Evidence & Scope': 91.5 },
    },
    scope: 'Government-wide AI service automation',
    startDate: '2023-01-01',
    endDate: '2024-08-31',
    budget: 'AED 35 Million',
    budgetUtilization: 89,
    benefitsRealized: [
      '85% of queries handled without human intervention',
      'Average resolution time reduced from 3 days to 15 minutes',
      '1.8 million AI-assisted interactions monthly',
    ],
    futureBenefits: [
      'Proactive service delivery',
      'Personalized government experience',
      'Multilingual AI expansion',
    ],
    impactSize: 'Transformational',
    impactEvidence: 'First government to achieve 85% AI automation rate globally',
    impactScope: 'All government services and citizens',
    keyAchievements: ['World Government Summit Innovation Award', 'Patent filed for AI service model'],
    challenges: ['Edge case handling', 'Continuous model improvement'],
  },
  {
    id: 'initiative-7',
    name: 'Smart City Digital Twin',
    description: 'Comprehensive digital twin of Abu Dhabi city infrastructure enabling real-time monitoring, simulation, and optimization of urban systems.',
    awardType: 'digital-ai',
    leadEntity: 'entity-25', // Abu Dhabi City Municipality
    collaboratingEntities: ['entity-16', 'entity-28', 'entity-21'],
    overallScore: 89.2,
    criteriaScores: {
      'digital-innovation': 92.5,
      'digital-implementation': 86.8,
      'digital-impact': 88.2,
    },
    subCriteriaScores: {
      'digital-implementation': { 'Budget & Timeline': 84.5, 'Realised Benefits': 87.5, 'Future Benefits': 88.5 },
      'digital-impact': { 'Impact Size': 89.5, 'Impact Evidence & Scope': 87.0 },
    },
    scope: 'City-wide infrastructure digital modeling',
    startDate: '2022-04-01',
    endDate: '2024-10-31',
    budget: 'AED 55 Million',
    budgetUtilization: 85,
    benefitsRealized: [
      'Infrastructure maintenance costs reduced by 30%',
      'Energy consumption optimized by 18%',
      'Traffic flow improved by 25%',
    ],
    futureBenefits: [
      'Predictive infrastructure maintenance',
      'Climate impact simulation',
      'Urban planning optimization',
    ],
    impactSize: 'Transformational',
    impactEvidence: 'Recognized as most comprehensive municipal digital twin in MENA',
    impactScope: 'All city infrastructure and services',
    keyAchievements: ['Real-time simulation of 50,000+ assets', 'Integration with 200+ IoT sensors'],
    challenges: ['Data accuracy and freshness', 'Computational requirements'],
  },
  {
    id: 'initiative-8',
    name: 'Predictive Health Analytics Platform',
    description: 'AI-driven platform for early disease detection, outbreak prediction, and personalized health recommendations using advanced machine learning algorithms.',
    awardType: 'digital-ai',
    leadEntity: 'entity-7', // Abu Dhabi Public Health Center
    collaboratingEntities: ['entity-18'],
    overallScore: 86.7,
    criteriaScores: {
      'digital-innovation': 90.0,
      'digital-implementation': 84.5,
      'digital-impact': 85.5,
    },
    subCriteriaScores: {
      'digital-implementation': { 'Budget & Timeline': 82.5, 'Realised Benefits': 85.0, 'Future Benefits': 86.0 },
      'digital-impact': { 'Impact Size': 86.5, 'Impact Evidence & Scope': 84.5 },
    },
    scope: 'Public health surveillance and prediction',
    startDate: '2023-03-01',
    endDate: '2024-12-31',
    budget: 'AED 28 Million',
    budgetUtilization: 82,
    benefitsRealized: [
      'Early outbreak detection improved by 60%',
      '95% accuracy in disease trend prediction',
      'Healthcare resource allocation optimized',
    ],
    futureBenefits: [
      'Personalized preventive care',
      'Pandemic preparedness enhancement',
      'Population health management',
    ],
    impactSize: 'Large',
    impactEvidence: 'Successfully predicted and contained 3 potential outbreaks',
    impactScope: 'All Abu Dhabi residents',
    keyAchievements: ['WHO recognition for innovation', 'First AI-based public health system in region'],
    challenges: ['Data privacy compliance', 'Algorithm bias mitigation'],
  },
  {
    id: 'initiative-9',
    name: 'Intelligent Transport Management System',
    description: 'AI-powered traffic management system using computer vision, IoT sensors, and machine learning to optimize traffic flow and reduce congestion.',
    awardType: 'digital-ai',
    leadEntity: 'entity-28', // Integrated Transport Center
    collaboratingEntities: ['entity-25', 'entity-26', 'entity-27'],
    overallScore: 84.3,
    criteriaScores: {
      'digital-innovation': 87.5,
      'digital-implementation': 82.0,
      'digital-impact': 83.5,
    },
    subCriteriaScores: {
      'digital-implementation': { 'Budget & Timeline': 80.5, 'Realised Benefits': 82.5, 'Future Benefits': 83.0 },
      'digital-impact': { 'Impact Size': 84.5, 'Impact Evidence & Scope': 82.5 },
    },
    scope: 'Emirate-wide traffic management',
    startDate: '2022-08-01',
    endDate: '2024-07-31',
    budget: 'AED 42 Million',
    budgetUtilization: 90,
    benefitsRealized: [
      'Average commute time reduced by 22%',
      'Traffic incidents detected 40% faster',
      'CO2 emissions reduced by 15%',
    ],
    futureBenefits: [
      'Autonomous vehicle integration',
      'Multimodal transport optimization',
      'Real-time route personalization',
    ],
    impactSize: 'Large',
    impactEvidence: 'Independent study confirmed significant congestion reduction',
    impactScope: 'All road users in Abu Dhabi',
    keyAchievements: ['First adaptive signal control in GCC', 'Integration with navigation apps'],
    challenges: ['Peak hour optimization', 'Weather impact handling'],
  },
  {
    id: 'initiative-10',
    name: 'AI-Enhanced Education Platform',
    description: 'Personalized learning platform using AI to adapt curriculum, provide intelligent tutoring, and identify learning gaps for students across Abu Dhabi schools.',
    awardType: 'digital-ai',
    leadEntity: 'entity-15', // Department of Education and Knowledge
    collaboratingEntities: ['entity-9', 'entity-10', 'entity-3'],
    overallScore: 81.9,
    criteriaScores: {
      'digital-innovation': 85.0,
      'digital-implementation': 79.5,
      'digital-impact': 81.2,
    },
    subCriteriaScores: {
      'digital-implementation': { 'Budget & Timeline': 77.5, 'Realised Benefits': 80.0, 'Future Benefits': 81.0 },
      'digital-impact': { 'Impact Size': 82.5, 'Impact Evidence & Scope': 80.0 },
    },
    scope: 'K-12 education across Abu Dhabi',
    startDate: '2023-06-01',
    endDate: '2025-05-31',
    budget: 'AED 38 Million',
    budgetUtilization: 72,
    benefitsRealized: [
      'Student performance improved by 18%',
      '250,000 students using personalized learning paths',
      'Teacher workload reduced by 25%',
    ],
    futureBenefits: [
      'Lifelong learning integration',
      'Career path recommendations',
      'Skills gap identification',
    ],
    impactSize: 'Large',
    impactEvidence: 'Significant improvement in standardized test scores',
    impactScope: 'All public school students in Abu Dhabi',
    keyAchievements: ['UNESCO recognition for educational innovation', 'Parent satisfaction at 92%'],
    challenges: ['Digital divide considerations', 'Teacher adoption'],
  },

  // ============= COMMUNITY & FAMILY INITIATIVES =============
  {
    id: 'initiative-11',
    name: 'Integrated Family Support Network',
    description: 'Comprehensive family support program connecting social services, healthcare, education, and community resources to provide holistic family assistance.',
    awardType: 'community-family',
    leadEntity: 'entity-11', // Family Care Authority
    collaboratingEntities: ['entity-14', 'entity-34', 'entity-12'],
    overallScore: 90.1,
    criteriaScores: {
      'community-innovation': 88.5,
      'community-implementation': 90.8,
      'community-impact': 91.0,
    },
    subCriteriaScores: {
      'community-implementation': { 'Budget & Timeline': 91.5, 'Realised Benefits': 90.5, 'Future Benefits': 90.5 },
      'community-impact': { 'Impact Size': 92.0, 'Impact Evidence & Scope': 90.0 },
    },
    scope: 'Family support services across Abu Dhabi',
    startDate: '2022-02-01',
    endDate: '2024-04-30',
    budget: 'AED 32 Million',
    budgetUtilization: 95,
    benefitsRealized: [
      '45,000 families received integrated support',
      'Service access time reduced by 70%',
      'Family wellbeing scores improved by 35%',
    ],
    futureBenefits: [
      'Predictive family needs assessment',
      'Community-based support networks',
      'Intergenerational programs',
    ],
    impactSize: 'Transformational',
    impactEvidence: 'UNICEF recognized as best practice in family support',
    impactScope: 'All families in Abu Dhabi, especially vulnerable populations',
    keyAchievements: ['First integrated family support platform in GCC', '98% beneficiary satisfaction'],
    challenges: ['Cultural sensitivity', 'Privacy considerations'],
  },
  {
    id: 'initiative-12',
    name: 'Community Wellbeing Centers',
    description: 'Network of multi-purpose community centers providing health, social, recreational, and educational services tailored to local community needs.',
    awardType: 'community-family',
    leadEntity: 'entity-14', // Department of Community Development
    collaboratingEntities: ['entity-18', 'entity-23', 'entity-25', 'entity-26'],
    overallScore: 86.4,
    criteriaScores: {
      'community-innovation': 84.0,
      'community-implementation': 87.2,
      'community-impact': 88.0,
    },
    subCriteriaScores: {
      'community-implementation': { 'Budget & Timeline': 86.5, 'Realised Benefits': 87.5, 'Future Benefits': 87.5 },
      'community-impact': { 'Impact Size': 89.5, 'Impact Evidence & Scope': 86.5 },
    },
    scope: 'Community centers across Abu Dhabi regions',
    startDate: '2021-11-01',
    endDate: '2024-11-30',
    budget: 'AED 75 Million',
    budgetUtilization: 88,
    benefitsRealized: [
      '25 community centers established',
      '180,000 community members served annually',
      'Social isolation reduced by 40%',
    ],
    futureBenefits: [
      'Mobile community services',
      'Virtual community programs',
      'Youth development hubs',
    ],
    impactSize: 'Large',
    impactEvidence: 'Community satisfaction surveys show 92% positive impact',
    impactScope: 'All communities in Abu Dhabi, Al Ain, and Al Dhafra',
    keyAchievements: ['Award for community engagement excellence', 'Model replicated in other emirates'],
    challenges: ['Geographic accessibility', 'Diverse community needs'],
  },
  {
    id: 'initiative-13',
    name: 'Early Childhood Development Program',
    description: 'Comprehensive program for children aged 0-8 focusing on health, nutrition, early education, and family support to ensure optimal development outcomes.',
    awardType: 'community-family',
    leadEntity: 'entity-37', // Abu Dhabi Early Childhood Authority
    collaboratingEntities: ['entity-18', 'entity-15', 'entity-11'],
    overallScore: 88.7,
    criteriaScores: {
      'community-innovation': 87.0,
      'community-implementation': 89.5,
      'community-impact': 89.5,
    },
    subCriteriaScores: {
      'community-implementation': { 'Budget & Timeline': 88.5, 'Realised Benefits': 90.0, 'Future Benefits': 90.0 },
      'community-impact': { 'Impact Size': 90.5, 'Impact Evidence & Scope': 88.5 },
    },
    scope: 'Early childhood development across Abu Dhabi',
    startDate: '2022-09-01',
    endDate: '2024-08-31',
    budget: 'AED 48 Million',
    budgetUtilization: 92,
    benefitsRealized: [
      '95,000 children enrolled in development programs',
      'School readiness improved by 45%',
      'Developmental delay detection improved by 60%',
    ],
    futureBenefits: [
      'Universal early childhood screening',
      'Parent education expansion',
      'Community-based early intervention',
    ],
    impactSize: 'Transformational',
    impactEvidence: 'Significant improvement in kindergarten readiness assessments',
    impactScope: 'All children aged 0-8 in Abu Dhabi',
    keyAchievements: ['World Bank recognition for early childhood investment', 'Parent engagement at 88%'],
    challenges: ['Hard-to-reach populations', 'Cultural awareness'],
  },
  {
    id: 'initiative-14',
    name: 'Social Inclusion & Accessibility Initiative',
    description: 'Multi-faceted program to enhance accessibility and inclusion for people of determination across public spaces, services, and employment opportunities.',
    awardType: 'community-family',
    leadEntity: 'entity-12', // Authority Of Social Contribution - Ma\'an
    collaboratingEntities: ['entity-14', 'entity-16', 'entity-17'],
    overallScore: 84.2,
    criteriaScores: {
      'community-innovation': 85.5,
      'community-implementation': 83.0,
      'community-impact': 84.0,
    },
    subCriteriaScores: {
      'community-implementation': { 'Budget & Timeline': 81.5, 'Realised Benefits': 83.5, 'Future Benefits': 84.0 },
      'community-impact': { 'Impact Size': 85.5, 'Impact Evidence & Scope': 82.5 },
    },
    scope: 'Accessibility and inclusion across Abu Dhabi',
    startDate: '2023-01-01',
    endDate: '2025-01-31',
    budget: 'AED 28 Million',
    budgetUtilization: 78,
    benefitsRealized: [
      '500+ public facilities made accessible',
      '8,000 people of determination employed',
      'Accessibility rating improved by 55%',
    ],
    futureBenefits: [
      'Universal design standards',
      'Inclusive employment programs',
      'Assistive technology innovation',
    ],
    impactSize: 'Large',
    impactEvidence: 'International accessibility standards achieved ahead of schedule',
    impactScope: 'All people of determination and their families',
    keyAchievements: ['UN recognition for inclusion efforts', 'First fully accessible government service center'],
    challenges: ['Legacy infrastructure', 'Awareness and training'],
  },
  {
    id: 'initiative-15',
    name: 'Youth Leadership & Civic Engagement Program',
    description: 'Comprehensive youth development program fostering leadership skills, civic participation, and community service among Abu Dhabi youth.',
    awardType: 'community-family',
    leadEntity: 'entity-23', // Abu Dhabi Sports Council
    collaboratingEntities: ['entity-15', 'entity-19', 'entity-14'],
    overallScore: 82.5,
    criteriaScores: {
      'community-innovation': 83.0,
      'community-implementation': 81.5,
      'community-impact': 83.0,
    },
    subCriteriaScores: {
      'community-implementation': { 'Budget & Timeline': 80.0, 'Realised Benefits': 82.0, 'Future Benefits': 82.5 },
      'community-impact': { 'Impact Size': 84.0, 'Impact Evidence & Scope': 82.0 },
    },
    scope: 'Youth engagement across Abu Dhabi',
    startDate: '2022-07-01',
    endDate: '2024-06-30',
    budget: 'AED 22 Million',
    budgetUtilization: 86,
    benefitsRealized: [
      '35,000 youth participated in leadership programs',
      '1,500 community projects completed',
      'Youth civic engagement increased by 50%',
    ],
    futureBenefits: [
      'Youth entrepreneurship pathways',
      'International exchange programs',
      'Digital civic engagement platforms',
    ],
    impactSize: 'Large',
    impactEvidence: 'Youth satisfaction and community contribution metrics significantly improved',
    impactScope: 'Youth aged 15-30 across Abu Dhabi',
    keyAchievements: ['Regional youth leadership summit hosted', 'Youth advisory council established'],
    challenges: ['Sustaining engagement', 'Reaching diverse youth populations'],
  },
];

// ============= HELPER FUNCTIONS =============

export const getInitiativesByAwardType = (awardType: InitiativeAwardType): Initiative[] => {
  return initiatives.filter(i => i.awardType === awardType);
};

export const getInitiativeById = (id: string): Initiative | undefined => {
  return initiatives.find(i => i.id === id);
};

export const getEntityNameById = (entityId: string): string => {
  const entity = entities.find(e => e.id === entityId);
  return entity?.name || 'Unknown Entity';
};

export const getCriteriaForAwardType = (awardType: InitiativeAwardType): InitiativeCriterion[] => {
  return allInitiativeCriteria[awardType];
};

export const getInitiativeCollaborators = (initiative: Initiative): { lead: string; collaborators: string[] } => {
  return {
    lead: getEntityNameById(initiative.leadEntity),
    collaborators: initiative.collaboratingEntities.map(id => getEntityNameById(id)),
  };
};
