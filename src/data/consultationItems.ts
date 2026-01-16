// Consultation Items Data for AI-Assisted Navigation
// Based on ADEO Assessment Framework and Initiative Awards

import { entities, criteria, Entity } from './assessmentData';
import { initiatives, Initiative } from './initiativeData';

export type VisualizationType = 
  | 'bar-chart' 
  | 'spider-chart' 
  | 'scatter-plot' 
  | 'network-diagram' 
  | 'gauge' 
  | 'trend-line' 
  | 'stacked-bar'
  | 'maturity'
  | 'none';

export type HighlightMode = 'compare' | 'sector' | 'filter' | 'focus' | 'none';
export type TargetType = 'entities' | 'sectors' | 'criteria' | 'initiatives';

export interface VisualTrigger3D {
  perspective: string;
  highlightMode: HighlightMode;
  targetType: TargetType;
  description: string;
}

export interface ConsultationItem {
  id: string;
  type: string;
  chipLabel: string;
  chipIcon: string;
  chipColor: string;
  exampleQuestions: string[];
  responseTemplate: string;
  visualization: VisualizationType;
  visualTrigger3D: VisualTrigger3D;
  category: 'entity' | 'initiative';
}

// ============= ENTITY AWARDS CONSULTATION ITEMS =============

export const entityConsultationItems: ConsultationItem[] = [
  {
    id: 'whole-of-gov-improvement',
    type: 'Whole-of-Gov Improvement Areas',
    chipLabel: 'Improvement Areas',
    chipIcon: 'BarChart3',
    chipColor: 'from-amber-500 to-amber-600',
    exampleQuestions: [
      'Across all participating entities, are there any common themes for continued improvement?',
      'Which of the 11 Drivers shows the lowest maturity across the government ecosystem?',
      "What is the general trend for 'Operational Excellence' in this cycle?",
    ],
    responseTemplate: "Across all entities, a recurring theme for improvement is {lowestCriterion}. While many have robust data, the transition from 'Check' to 'Improve' remains a key growth area.",
    visualization: 'bar-chart',
    visualTrigger3D: {
      perspective: 'entities',
      highlightMode: 'none',
      targetType: 'entities',
      description: 'Whole of Govt Perspective: Visualizing the global spread of entity spheres.',
    },
    category: 'entity',
  },
  {
    id: 'sector-outcomes',
    type: 'Sector-Specific Outcomes',
    chipLabel: 'Education Sector',
    chipIcon: 'Network',
    chipColor: 'from-teal-500 to-teal-600',
    exampleQuestions: [
      'For the entities within the Education sector, are there any common themes?',
      'What are the key strengths of the Education and Knowledge sector?',
      'Which entity in the Education sector is the top performer?',
    ],
    responseTemplate: 'The Education, Knowledge and Human Capital sector comprises {entityCount} entities. Their collective strength lies in {keyAchievement}, while opportunities exist in {improvementArea}.',
    visualization: 'spider-chart',
    visualTrigger3D: {
      perspective: 'sectors',
      highlightMode: 'sector',
      targetType: 'sectors',
      description: 'ADGE Sectors Perspective: Zoomed into the Education Sector.',
    },
    category: 'entity',
  },
  {
    id: 'sector-comparison',
    type: 'Sector Comparison',
    chipLabel: 'Compare Sectors',
    chipIcon: 'GitCompare',
    chipColor: 'from-indigo-500 to-indigo-600',
    exampleQuestions: [
      'How does the Education sector compare to the Health sector?',
      'Compare the performance of two government sectors.',
      'Which sector outperforms in innovation metrics?',
    ],
    responseTemplate: 'Comparing {sector1} with {sector2}: The former excels in {strength1} while the latter leads in {strength2}. Both sectors show opportunities for collaboration.',
    visualization: 'spider-chart',
    visualTrigger3D: {
      perspective: 'sectors',
      highlightMode: 'compare',
      targetType: 'sectors',
      description: 'ADGE Sectors Perspective: Highlighting both sectors for comparison.',
    },
    category: 'entity',
  },
  {
    id: 'entity-deep-dive',
    type: 'Entity Deep Dive',
    chipLabel: 'Entity Analysis',
    chipIcon: 'Search',
    chipColor: 'from-blue-500 to-blue-600',
    exampleQuestions: [
      'Deep dive into the performance of the Abu Dhabi Early Childhood Authority.',
      "What are the 'Edges' or strengths for this specific entity?",
      'Show me the maturity continuum level for Rabdan Academy.',
    ],
    responseTemplate: "{entityName} is currently at Level {maturityLevel} of the maturity continuum. Their 'Edge' lies in {keyStrength}, while their primary opportunity is {improvementArea}.",
    visualization: 'spider-chart',
    visualTrigger3D: {
      perspective: 'entities',
      highlightMode: 'focus',
      targetType: 'entities',
      description: 'By Performance Perspective: Highlighting the specific entity sphere within its cluster.',
    },
    category: 'entity',
  },
  {
    id: 'peer-comparison',
    type: 'Peer Comparison (A vs. B)',
    chipLabel: 'Compare Entities',
    chipIcon: 'Users',
    chipColor: 'from-violet-500 to-violet-600',
    exampleQuestions: [
      'Compare the performance of Entity A v/s B.',
      "How does the Department of Energy compare to the Department of Health in 'Future Readiness'?",
      "Who leads in 'Human Capability' between these two selected entities?",
    ],
    responseTemplate: "While Entity A leads in Drivers (Digital Capability), Entity B shows higher maturity in Outcomes, indicating a more efficient conversion of capability into public value.",
    visualization: 'spider-chart',
    visualTrigger3D: {
      perspective: 'entities',
      highlightMode: 'compare',
      targetType: 'entities',
      description: 'Whole of Govt Perspective: Split-screen highlighting the two specific entities mentioned.',
    },
    category: 'entity',
  },
];

// ============= INITIATIVE AWARDS CONSULTATION ITEMS =============

export const initiativeConsultationItems: ConsultationItem[] = [
  {
    id: 'collaboration-efficiency',
    type: 'Collaboration Efficiency',
    chipLabel: 'Collaboration',
    chipIcon: 'Network',
    chipColor: 'from-amber-500 to-amber-600',
    exampleQuestions: [
      'How many government entities collaborated on the Abu Dhabi Economic Resilience Program?',
      'Did the lead entity successfully navigate cross-departmental silos?',
      'Was this initiative completed on time and within budget?',
    ],
    responseTemplate: "This initiative involved {entityCount} entities. The 'Lead Entity' successfully navigated cross-boundary silos to deliver benefits on schedule and within budget.",
    visualization: 'network-diagram',
    visualTrigger3D: {
      perspective: 'strategic-impact',
      highlightMode: 'focus',
      targetType: 'initiatives',
      description: 'Initiative Awards: Highlighting the central initiative diamond and its partner satellites.',
    },
    category: 'initiative',
  },
  {
    id: 'digital-ai-impact',
    type: 'Digital / AI Impact',
    chipLabel: 'Digital/AI',
    chipIcon: 'Zap',
    chipColor: 'from-teal-500 to-teal-600',
    exampleQuestions: [
      'What was the outcome of the Digital / AI Initiative Award category?',
      'Did the initiative use trustworthy data to redefine service delivery?',
      'How innovative was the solution compared to existing government standards?',
    ],
    responseTemplate: "The {initiativeName} redefined service delivery by leveraging trustworthy data, resulting in a transformative impact score of {score}/100 for Abu Dhabi's people.",
    visualization: 'trend-line',
    visualTrigger3D: {
      perspective: 'digital-ai',
      highlightMode: 'filter',
      targetType: 'initiatives',
      description: "Digital / AI Category: Zoomed into high-scoring 'groundbreaking' nodes.",
    },
    category: 'initiative',
  },
  {
    id: 'strategic-alignment',
    type: 'Strategic Alignment',
    chipLabel: 'Strategic Impact',
    chipIcon: 'Target',
    chipColor: 'from-purple-500 to-purple-600',
    exampleQuestions: [
      "How well does this initiative align with Abu Dhabi's long-term strategic objectives?",
      'Were all anticipated benefits realized during the implementation phase?',
      "Is this project considered a 'Highly Successful' strategic impact initiative?",
    ],
    responseTemplate: "This initiative is rated 'Highly Successful' because its outcomes directly realized the government's long-term goal of {strategyPoint} with 100% of benefits realized.",
    visualization: 'stacked-bar',
    visualTrigger3D: {
      perspective: 'strategic-impact',
      highlightMode: 'filter',
      targetType: 'initiatives',
      description: 'Strategic Impact Category: Highlighting the largest initiative diamonds in the star-field.',
    },
    category: 'initiative',
  },
  {
    id: 'public-value-evidence',
    type: 'Public Value Evidence',
    chipLabel: 'Community Impact',
    chipIcon: 'Heart',
    chipColor: 'from-pink-500 to-pink-600',
    exampleQuestions: [
      'What is the evidence of improvement for the community?',
      "How was the 'Impact Size' calculated for this community initiative?",
      'Can you show the specific public value delivered by this collaboration?',
    ],
    responseTemplate: "The evidence for impact is far-reaching; for instance, {impactExample}. This correlates with the 'Impact Evidence & Scope' score of {score}.",
    visualization: 'gauge',
    visualTrigger3D: {
      perspective: 'community-family',
      highlightMode: 'focus',
      targetType: 'initiatives',
      description: "Community & Family Category: Highlighting the visual nodes with high 'Impact Size'.",
    },
    category: 'initiative',
  },
  {
    id: 'future-readiness',
    type: 'Future Readiness',
    chipLabel: 'Future Benefits',
    chipIcon: 'Lightbulb',
    chipColor: 'from-green-500 to-green-600',
    exampleQuestions: [
      'Are the future benefits of this initiative on track to be achieved?',
      'How sustainable are the positive impacts of this project?',
      'Does the initiative have a clear plan for identifying future benefits?',
    ],
    responseTemplate: "While current implementation is strong, the future benefits are 'Highly Likely' to be achieved due to robust risk management and governance frameworks.",
    visualization: 'trend-line',
    visualTrigger3D: {
      perspective: 'strategic-impact',
      highlightMode: 'filter',
      targetType: 'initiatives',
      description: "Initiative Awards: Selecting the 'Future Readiness' filter or highlighting nodes with high future benefit scores.",
    },
    category: 'initiative',
  },
];

// ============= HELPER FUNCTIONS =============

export function getConsultationItemsByCategory(category: 'entity' | 'initiative'): ConsultationItem[] {
  return category === 'entity' ? entityConsultationItems : initiativeConsultationItems;
}

export function getConsultationItemById(id: string): ConsultationItem | undefined {
  return [...entityConsultationItems, ...initiativeConsultationItems].find(item => item.id === id);
}

// Calculate lowest scoring criterion across all entities
export function calculateLowestCriterion(): { name: string; average: number } {
  const criterionAverages = criteria.map(c => ({
    name: c.name,
    average: entities.reduce((sum, e) => sum + (e.criteriaScores[c.id] || 0), 0) / entities.length
  }));
  
  return criterionAverages.reduce((lowest, current) => 
    current.average < lowest.average ? current : lowest
  );
}

// Get sector statistics
export function getSectorStats(sectorName: string): { 
  entityCount: number; 
  avgScore: number; 
  topEntity: Entity | undefined;
} {
  const sectorEntities = entities.filter(e => e.sector === sectorName);
  const avgScore = sectorEntities.reduce((sum, e) => sum + e.overallScore, 0) / (sectorEntities.length || 1);
  const topEntity = sectorEntities.sort((a, b) => b.overallScore - a.overallScore)[0];
  
  return {
    entityCount: sectorEntities.length,
    avgScore,
    topEntity,
  };
}

// Get initiative collaboration stats
export function getInitiativeCollaborationStats(initiative: Initiative): {
  entityCount: number;
  leadEntityName: string;
  collaboratorNames: string[];
} {
  const leadEntity = entities.find(e => e.id === initiative.leadEntity);
  const collaborators = initiative.collaboratingEntities
    .map(id => entities.find(e => e.id === id))
    .filter(Boolean) as Entity[];
  
  return {
    entityCount: 1 + collaborators.length,
    leadEntityName: leadEntity?.name || 'Unknown',
    collaboratorNames: collaborators.map(e => e.name),
  };
}
