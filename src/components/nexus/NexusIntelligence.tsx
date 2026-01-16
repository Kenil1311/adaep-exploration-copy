import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Mic, MicOff, MessageSquare, ChevronLeft, Sparkles, Keyboard } from 'lucide-react';
import OrganicWaveform from './OrganicWaveform';
import DecisionChips, { DecisionChip } from './DecisionChips';
import NarrativePane from './NarrativePane';
import { useAudioAnalyzer } from '@/hooks/useAudioAnalyzer';
import { 
  entities, 
  criteria, 
  pillars, 
  Entity, 
  getEntityById, 
  getCriterionById 
} from '@/data/assessmentData';
import { 
  getEntityPosition, 
  sectorDefinitions, 
  getEntitySector 
} from '../exploration/ExplorationScene';
import { 
  initiatives, 
  Initiative, 
  awardTypeInfo 
} from '@/data/initiativeData';

// Sector positions for camera targeting (must match ExplorationScene)
const sectorPositions: Record<string, [number, number, number]> = {
  'economic-development': [-40, 15, -20],
  'finance': [-20, 15, -20],
  'health': [0, 15, -20],
  'education': [20, 15, -20],
  'community': [40, 15, -20],
  'infrastructure': [-40, 0, 0],
  'energy': [-20, 0, 0],
  'culture': [0, 0, 0],
  'safety': [20, 0, 0],
  'government-enablement': [40, 0, 0],
};

type DisplayMode = 'collapsed' | 'expanded';
type ContentView = 'chips' | 'response';
type WaveformState = 'idle' | 'listening' | 'processing' | 'responding';

// Enhanced NavigationIntent with 3D world control
export interface NavigationIntent {
  type: 'entity' | 'entity-focus' | 'criterion' | 'pillar' | 'tier' | 'overview' | 'analysis' | 'initiative' | 
        'entity-compare' | 'sector-highlight' | 'sector-compare' | 'maturity-view' | 'perspective-switch' | 'reset-highlights';
  target?: string;
  targets?: string[];  // For multi-entity comparisons or sector comparisons
  perspective?: string;  // Entity/Initiative perspective to switch to
  highlightMode?: 'compare' | 'sector' | 'filter' | 'none';
  fadeOthers?: boolean;  // Dim non-selected nodes
  position?: [number, number, number];
  lookAt?: [number, number, number];
}

interface NexusIntelligenceProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (intent: NavigationIntent) => void;
  awardMode: 'entities' | 'initiatives';
  selectedEntity?: Entity | null;
  selectedInitiative?: Initiative | null;
  // Lifted visualization state for responsive 3D world
  onVisualizationChange?: (data: { 
    isOpen: boolean; 
    visualization: 'spider' | 'gauge' | 'maturity' | 'none'; 
    visualizationData: any;
    title?: string;
    isBuilding?: boolean;
  }) => void;
}

interface AIResponse {
  title: string;
  content: string;
  edges: string[];
  improvements: string[];
  visualization?: 'spider' | 'gauge' | 'maturity' | 'none';
  visualizationData?: any;
  intent?: NavigationIntent;
}

// Generate AI response based on chip selection
function generateChipResponse(chip: DecisionChip, awardMode: 'entities' | 'initiatives'): AIResponse {
  if (awardMode === 'entities') {
    switch (chip.id) {
      case 'whole-of-gov-improvement': {
        // Calculate lowest scoring criterion
        const criterionAverages = criteria.map(c => ({
          name: c.name,
          average: entities.reduce((sum, e) => sum + (e.criteriaScores[c.id] || 0), 0) / entities.length
        }));
        const lowest = criterionAverages.reduce((min, c) => c.average < min.average ? c : min);
        
        return {
          title: 'Whole-of-Government Improvement Areas',
          content: `Across all ${entities.length} entities, a recurring theme for improvement is ${lowest.name} (avg: ${lowest.average.toFixed(1)}). While many have robust data, the transition from 'Check' to 'Improve' remains a key growth area.`,
          edges: [
            'Digital Capability shows consistent strength',
            'Service Delivery maintains high standards',
          ],
          improvements: [
            `${lowest.name} requires focused attention`,
            'Organisational Learning needs enhancement',
            'Cross-departmental integration gaps identified',
          ],
          visualization: 'none',
          intent: {
            type: 'perspective-switch',
            perspective: 'entities',
            highlightMode: 'none',
          },
        };
      }

      case 'sector-outcomes': {
        // Focus specifically on the Education sector
        const targetSector = 'education';
        const sectorName = 'Education, Knowledge and Human Capital';
        
        // Find entities in the Education sector
        const sectorEntities = entities.filter(e => 
          ['Department of Education and Knowledge', 
           'Abu Dhabi Centre for Technical and Vocational Education and Training',
           'Abu Dhabi Vocational Education and Training Institute',
           'Institute of Applied Technology',
           'Khalifa University',
           'Sorbonne University Abu Dhabi',
           'Mohamed Bin Zayed University for Humanities',
           'Rabdan Academy'
          ].includes(e.name)
        );
        
        const avgScore = sectorEntities.reduce((sum, e) => sum + e.overallScore, 0) / (sectorEntities.length || 1);
        const topEntity = sectorEntities.sort((a, b) => b.overallScore - a.overallScore)[0];
        
        // Calculate sector-specific strengths (highest criterion across sector)
        const criterionTotals: Record<string, number> = {};
        sectorEntities.forEach(e => {
          Object.entries(e.criteriaScores).forEach(([cId, score]) => {
            criterionTotals[cId] = (criterionTotals[cId] || 0) + score;
          });
        });
        const highestCriterionEntry = Object.entries(criterionTotals)
          .sort(([, a], [, b]) => b - a)[0];
        const highestCriterionName = criteria.find(c => c.id === highestCriterionEntry?.[0])?.name || 'Digital Capability';
        
        const lowestCriterionEntry = Object.entries(criterionTotals)
          .sort(([, a], [, b]) => a - b)[0];
        const lowestCriterionName = criteria.find(c => c.id === lowestCriterionEntry?.[0])?.name || 'Risk Management';
        
        // Camera position to frame the Education sector (at [20, 15, -20])
        const sectorPos = sectorPositions[targetSector];
        const cameraPos: [number, number, number] = [
          sectorPos[0] + 5,      // Slightly offset to the right
          sectorPos[1] + 8,      // Above the sector
          sectorPos[2] + 30      // In front of the sector
        ];
        
        return {
          title: `${sectorName} Sector Analysis`,
          content: `The ${sectorName} sector comprises ${sectorEntities.length} entities with an average score of ${avgScore.toFixed(1)}. The sector excels in ${highestCriterionName}, while opportunities exist in ${lowestCriterionName}. The top performer is ${topEntity?.name || 'Khalifa University'} with ${topEntity?.overallScore.toFixed(1) || '88.0'} points.`,
          edges: sectorEntities.slice(0, 3).map(e => `${e.name.split(' ').slice(-2).join(' ')}: ${e.overallScore.toFixed(1)}`),
          improvements: [
            `Focus area: ${lowestCriterionName}`,
            'Cross-entity knowledge sharing opportunities',
            'Sector-wide digital integration initiatives',
          ],
          visualization: 'spider',
          visualizationData: {
            primary: topEntity?.criteriaScores || {},
            primaryLabel: topEntity?.name.split(' ').slice(-2).join(' ') || 'Top Entity',
          },
          intent: {
            type: 'sector-highlight',
            target: targetSector,
            perspective: 'sectors',
            fadeOthers: true,
            position: cameraPos,
            lookAt: sectorPos,
          },
        };
      }

      case 'sector-comparison': {
        // Compare Education and Health sectors
        const sector1Id = 'education';
        const sector2Id = 'health';
        const sector1Name = 'Education, Knowledge and Human Capital';
        const sector2Name = 'Health and Wellbeing';
        
        // Education sector entities
        const sector1Entities = entities.filter(e => 
          ['Department of Education and Knowledge', 
           'Abu Dhabi Centre for Technical and Vocational Education and Training',
           'Abu Dhabi Vocational Education and Training Institute',
           'Institute of Applied Technology',
           'Khalifa University',
           'Sorbonne University Abu Dhabi',
           'Mohamed Bin Zayed University for Humanities',
           'Rabdan Academy'
          ].includes(e.name)
        );
        
        // Health sector entities
        const sector2Entities = entities.filter(e => 
          ['Department of Health', 'Abu Dhabi Public Health Center'].includes(e.name)
        );
        
        const sector1Avg = sector1Entities.reduce((sum, e) => sum + e.overallScore, 0) / (sector1Entities.length || 1);
        const sector2Avg = sector2Entities.reduce((sum, e) => sum + e.overallScore, 0) / (sector2Entities.length || 1);
        
        const sector1Top = sector1Entities.sort((a, b) => b.overallScore - a.overallScore)[0];
        const sector2Top = sector2Entities.sort((a, b) => b.overallScore - a.overallScore)[0];
        
        // Camera position to frame both Education [20, 15, -20] and Health [0, 15, -20] sectors
        const eduPos = sectorPositions[sector1Id];
        const healthPos = sectorPositions[sector2Id];
        const midpoint: [number, number, number] = [
          (eduPos[0] + healthPos[0]) / 2,   // 10
          (eduPos[1] + healthPos[1]) / 2,   // 15
          (eduPos[2] + healthPos[2]) / 2,   // -20
        ];
        const cameraPos: [number, number, number] = [
          midpoint[0],           // 10
          midpoint[1] + 10,      // 25
          midpoint[2] + 35       // 15
        ];
        
        return {
          title: `Sector Comparison: Education vs Health`,
          content: `Comparing ${sector1Name} (${sector1Entities.length} entities, avg ${sector1Avg.toFixed(1)}) with ${sector2Name} (${sector2Entities.length} entities, avg ${sector2Avg.toFixed(1)}). The Education sector leads in breadth with ${sector1Entities.length} specialized institutions, while the Health sector shows concentrated excellence.`,
          edges: [
            `Education Top: ${sector1Top?.name.split(' ').slice(-2).join(' ') || 'N/A'} (${sector1Top?.overallScore.toFixed(1) || 'N/A'})`,
            `Health Top: ${sector2Top?.name.split(' ').slice(-2).join(' ') || 'N/A'} (${sector2Top?.overallScore.toFixed(1) || 'N/A'})`,
          ],
          improvements: [
            'Cross-sector collaboration opportunities',
            'Health-education integration initiatives',
            'Shared digital infrastructure potential',
          ],
          visualization: 'spider',
          visualizationData: {
            primary: sector1Top?.criteriaScores || {},
            secondary: sector2Top?.criteriaScores || {},
            primaryLabel: 'Education',
            secondaryLabel: 'Health',
          },
          intent: {
            type: 'sector-compare',
            targets: [sector1Id, sector2Id],
            perspective: 'sectors',
            highlightMode: 'compare',
            fadeOthers: true,
            position: cameraPos,
            lookAt: midpoint,
          },
        };
      }

      case 'entity-deep-dive': {
        const topEntity = entities.sort((a, b) => b.overallScore - a.overallScore)[0];
        const maturityLevel = topEntity.overallScore >= 85 ? 4 : topEntity.overallScore >= 70 ? 3 : topEntity.overallScore >= 55 ? 2 : 1;
        const scores = Object.entries(topEntity.criteriaScores);
        const highestCriterion = scores.reduce((max, [id, score]) => score > max[1] ? [id, score] : max);
        const lowestCriterion = scores.reduce((min, [id, score]) => score < min[1] ? [id, score] : min);
        
        // Calculate pillar averages
        const pillarScores = {
          drivers: scores.filter(([id]) => 
            ['human-centric-strategy', 'future-readiness', 'human-capability', 'digital-capability', 'service-delivery',
             'governance', 'collaboration', 'organisational-learning', 'communications', 'risk-management', 'financial-asset-management'].includes(id)
          ).reduce((sum, [, v]) => sum + v, 0) / 11,
          accelerators: topEntity.criteriaScores['adaptability-innovation'] || 0,
          outcomes: topEntity.criteriaScores['sustainable-performance'] || 0,
        };
        
        // Get entity position and calculate close camera position
        const entityPos = getEntityPosition(topEntity, 'overview');
        const cameraPos: [number, number, number] = [
          entityPos[0] + 3,
          entityPos[1] + 2,
          entityPos[2] + 10
        ];
        
        return {
          title: `Entity Analysis: ${topEntity.name}`,
          content: `${topEntity.name} is at Maturity Level ${maturityLevel} with an overall score of ${topEntity.overallScore.toFixed(1)}. Their key strength ("Edge") is ${criteria.find(c => c.id === highestCriterion[0])?.name || 'Digital Capability'} (${highestCriterion[1].toFixed(1)}), while their primary improvement opportunity is ${criteria.find(c => c.id === lowestCriterion[0])?.name || 'Risk Management'} (${lowestCriterion[1].toFixed(1)}).`,
          edges: [
            `Overall Score: ${topEntity.overallScore.toFixed(1)}`,
            `Sector: ${topEntity.sector}`,
            `Tier: ${topEntity.tier === 'top' ? 'Role Model' : topEntity.tier === 'high' ? 'High Performer' : 'Developing'}`,
            `Drivers: ${pillarScores.drivers.toFixed(1)} | Accelerators: ${pillarScores.accelerators.toFixed(1)} | Outcomes: ${pillarScores.outcomes.toFixed(1)}`,
          ],
          improvements: [
            `Focus area: ${criteria.find(c => c.id === lowestCriterion[0])?.name}`,
            ...(topEntity.weaknesses?.slice(0, 2) || ['Continuous improvement tracking']),
          ],
          visualization: 'spider',
          visualizationData: {
            primary: topEntity.criteriaScores,
            primaryLabel: topEntity.name.split(' ').slice(-2).join(' '),
          },
          intent: {
            type: 'entity-focus',
            target: topEntity.id,
            perspective: 'overview',
            fadeOthers: true,
            position: cameraPos,
            lookAt: entityPos,
          },
        };
      }

      case 'peer-comparison': {
        const topTwo = entities.slice(0, 2);
        
        // Get positions of both entities and calculate camera to frame both
        const pos1 = getEntityPosition(topTwo[0], 'overview');
        const pos2 = getEntityPosition(topTwo[1], 'overview');
        const midpoint: [number, number, number] = [
          (pos1[0] + pos2[0]) / 2,
          (pos1[1] + pos2[1]) / 2,
          (pos1[2] + pos2[2]) / 2,
        ];
        
        // Calculate distance between entities and position camera accordingly
        const distance = Math.sqrt(
          Math.pow(pos2[0] - pos1[0], 2) + 
          Math.pow(pos2[1] - pos1[1], 2) + 
          Math.pow(pos2[2] - pos1[2], 2)
        );
        const cameraDistance = Math.max(18, distance * 0.9);
        const cameraPos: [number, number, number] = [
          midpoint[0],
          midpoint[1] + 5,
          midpoint[2] + cameraDistance
        ];
        
        return {
          title: 'Entity Performance Comparison',
          content: `Comparing ${topTwo[0].name} (${topTwo[0].overallScore.toFixed(1)}) with ${topTwo[1].name} (${topTwo[1].overallScore.toFixed(1)}). ${topTwo[0].name} leads in Digital Capability and Service Delivery, whereas ${topTwo[1].name} demonstrates superior efficiency in Sustainable Performance and Risk Management.`,
          edges: [
            `${topTwo[0].name.split(' ').slice(-2).join(' ')} excels in Human-Centric Strategy`,
            `Strong governance frameworks across both entities`,
          ],
          improvements: [
            'Cross-entity collaboration opportunities identified',
            'Knowledge sharing mechanisms could enhance both',
          ],
          visualization: 'spider',
          visualizationData: {
            primary: topTwo[0].criteriaScores,
            secondary: topTwo[1].criteriaScores,
            primaryLabel: topTwo[0].name.split(' ').slice(-2).join(' '),
            secondaryLabel: topTwo[1].name.split(' ').slice(-2).join(' '),
          },
          intent: {
            type: 'entity-compare',
            targets: [topTwo[0].id, topTwo[1].id],
            perspective: 'overview',
            highlightMode: 'compare',
            fadeOthers: true,
            position: cameraPos,
            lookAt: midpoint,
          },
        };
      }
      
      default:
        return {
          title: 'Analysis',
          content: 'Processing your request...',
          edges: [],
          improvements: [],
          visualization: 'none',
        };
    }
  } else {
    // Initiative mode responses
    switch (chip.id) {
      case 'collaboration-efficiency': {
        const topInitiative = initiatives[0];
        const collaboratorCount = topInitiative.collaboratingEntities.length + 1;
        return {
          title: 'Collaboration Efficiency Analysis',
          content: `The ${topInitiative.name} initiative involved ${collaboratorCount} entities. The lead entity successfully navigated cross-boundary silos to deliver benefits on schedule and within budget, demonstrating effective cross-departmental coordination.`,
          edges: [
            `Lead Entity: ${entities.find(e => e.id === topInitiative.leadEntity)?.name || 'Department of Government Enablement'}`,
            `Partner Entities: ${collaboratorCount - 1}`,
            `Overall Score: ${topInitiative.overallScore.toFixed(1)}`,
          ],
          improvements: [
            'Resource allocation coordination needed',
            'Joint KPI frameworks required',
          ],
          visualization: 'none',
          intent: {
            type: 'initiative',
            target: topInitiative.id,
            perspective: 'strategic-impact',
          },
        };
      }

      case 'digital-ai-impact': {
        const digitalInitiatives = initiatives.filter(i => i.awardType === 'digital-ai');
        const avgScore = digitalInitiatives.reduce((sum, i) => sum + i.overallScore, 0) / digitalInitiatives.length;
        return {
          title: 'Digital/AI Innovation Impact',
          content: `${digitalInitiatives.length} digital/AI initiatives demonstrate groundbreaking solutions leveraging trustworthy data to redefine service delivery and enhance accessibility. Innovation scoring uses the formula: Score = A + (B × C) combining innovation, implementation, and impact.`,
          edges: digitalInitiatives.slice(0, 2).map(i => `${i.name}: ${i.overallScore.toFixed(1)}`),
          improvements: [
            'AI governance frameworks needed',
            'Ethical AI considerations ongoing',
          ],
          visualization: 'gauge',
          visualizationData: {
            drivers: avgScore * 0.33,
            accelerators: avgScore * 0.34,
            outcomes: avgScore * 0.33,
          },
          intent: {
            type: 'perspective-switch',
            perspective: 'digital-ai',
          },
        };
      }

      case 'strategic-alignment': {
        const strategicInitiatives = initiatives.filter(i => i.awardType === 'strategic-impact');
        const topStrategic = strategicInitiatives[0];
        const benefitCount = topStrategic?.benefitsRealized?.length || 0;
        return {
          title: 'Strategic Alignment Analysis',
          content: `This initiative is rated 'Highly Successful' because its outcomes directly realized the government's long-term strategic objectives with ${benefitCount} benefits realized. ${topStrategic?.name} demonstrates exceptional alignment with Abu Dhabi's vision.`,
          edges: [
            'Clear implementation milestones achieved',
            'Measurable impact demonstrated',
            `Benefits Realized: ${benefitCount}`,
          ],
          improvements: [
            'Longer-term benefit tracking needed',
            'Stakeholder feedback integration',
          ],
          visualization: 'none',
          intent: {
            type: 'perspective-switch',
            perspective: 'strategic-impact',
          },
        };
      }

      case 'public-value-evidence': {
        const communityInitiatives = initiatives.filter(i => i.awardType === 'community-family');
        const avgScore = communityInitiatives.reduce((sum, i) => sum + i.overallScore, 0) / communityInitiatives.length;
        return {
          title: 'Public Value & Community Impact',
          content: `${communityInitiatives.length} initiatives successfully foster intergenerational connections and social unity, preserving Abu Dhabi's cultural heritage while enhancing quality of life. The evidence for impact is far-reaching with measurable improvements in community wellbeing.`,
          edges: communityInitiatives.slice(0, 2).map(i => `${i.name}: ${i.impactSize} Impact`),
          improvements: [
            'Long-term social impact measurement',
            'Community feedback integration',
          ],
          visualization: 'gauge',
          visualizationData: {
            drivers: avgScore * 0.33,
            accelerators: avgScore * 0.34,
            outcomes: avgScore * 0.33,
          },
          intent: {
            type: 'perspective-switch',
            perspective: 'community-family',
          },
        };
      }

      case 'future-readiness': {
        const highFutureInitiatives = initiatives.filter(i => i.futureBenefits && i.futureBenefits.length > 2);
        return {
          title: 'Future Readiness Analysis',
          content: `Analysis shows ${highFutureInitiatives.length} initiatives with "Highly Likely" future benefit achievement due to robust risk management and governance frameworks. ${((highFutureInitiatives.length / initiatives.length) * 100).toFixed(0)}% of initiatives have documented sustainability plans ensuring long-term positive impact.`,
          edges: [
            'Sustainability plans documented',
            'Scalability pathways defined',
            `${highFutureInitiatives.length} high-confidence initiatives`,
          ],
          improvements: [
            'Benefit realization tracking gaps',
            'Risk mitigation for future phases',
          ],
          visualization: 'none',
          intent: {
            type: 'perspective-switch',
            perspective: 'strategic-impact',
          },
        };
      }
      
      default:
        return {
          title: 'Analysis',
          content: 'Processing your request...',
          edges: [],
          improvements: [],
          visualization: 'none',
        };
    }
  }
}

export default function NexusIntelligence({
  isOpen,
  onClose,
  onNavigate,
  awardMode,
  selectedEntity,
  selectedInitiative,
  onVisualizationChange,
}: NexusIntelligenceProps) {
  const [displayMode, setDisplayMode] = useState<DisplayMode>('collapsed');
  const [contentView, setContentView] = useState<ContentView>('chips');
  const [waveformState, setWaveformState] = useState<WaveformState>('idle');
  const [selectedChip, setSelectedChip] = useState<DecisionChip | null>(null);
  const [currentResponse, setCurrentResponse] = useState<AIResponse | null>(null);
  const [textInput, setTextInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [showVisualization, setShowVisualization] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  // Audio analyzer for voice-reactive waveform
  const { audioLevel, isActive: isAnalyzing, startAnalyzing, stopAnalyzing } = useAudioAnalyzer();
  // Track if currently listening to avoid stale closures
  const isListeningRef = useRef(false);

  // Reset chat panel state when closed
  useEffect(() => {
    if (!isOpen) {
      // Reset all UI state when panel closes
      setDisplayMode('collapsed');
      setContentView('chips');
      setWaveformState('idle');
      setSelectedChip(null);
      setCurrentResponse(null);
      setTextInput('');
      setShowTextInput(false);
      setShowVisualization(false);
      isListeningRef.current = false;
      
      // Stop any active speech recognition
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // Ignore errors on abort
        }
      }
      
      // Stop audio analyzer if active
      stopAnalyzing();
    }
  }, [isOpen, stopAnalyzing]);

  // Handle text query - defined before speech recognition setup
  const handleTextQuery = useCallback((query: string) => {
    const q = query.toLowerCase();
    
    const matchingChip = (awardMode === 'entities' 
      ? [
          { id: 'peer-comparison', keywords: ['compare', 'versus', 'vs', 'peer'] },
          { id: 'sector-outcomes', keywords: ['education', 'sector insight'] },
          { id: 'sector-comparison', keywords: ['sector compare', 'compare sector', 'health vs', 'education vs'] },
          { id: 'entity-deep-dive', keywords: ['entity', 'analysis', 'deep dive', 'detail'] },
          { id: 'whole-of-gov-improvement', keywords: ['improvement', 'whole', 'government', 'improve'] },
        ]
      : [
          { id: 'strategic-alignment', keywords: ['strategic', 'impact', 'implement'] },
          { id: 'digital-ai-impact', keywords: ['digital', 'ai', 'innovation'] },
          { id: 'collaboration-efficiency', keywords: ['collaboration', 'network', 'joint'] },
          { id: 'public-value-evidence', keywords: ['community', 'family', 'social'] },
          { id: 'future-readiness', keywords: ['future', 'benefit', 'trajectory'] },
        ]
    ).find(c => c.keywords.some(k => q.includes(k)));

    if (matchingChip) {
      const chip: DecisionChip = {
        id: matchingChip.id,
        label: matchingChip.id,
        question: query,
        category: awardMode === 'entities' ? 'entity' : 'initiative',
        icon: <Sparkles className="w-4 h-4" />,
        color: 'from-primary to-amber-500',
      };
      // Inline chip handling to avoid circular dependency
      setSelectedChip(chip);
      setShowVisualization(false);
      setWaveformState('processing');
      
      setTimeout(() => {
        const response = generateChipResponse(chip, awardMode);
        setCurrentResponse(response);
        setContentView('response');
        setDisplayMode('expanded');
        setWaveformState('responding');

        // Show visualization immediately with the response (synced with AI typing)
        if (response.visualization && response.visualization !== 'none') {
          setShowVisualization(true);
        }

        if (response.intent) {
          setTimeout(() => onNavigate(response.intent!), 500);
        }
      }, 800);
    }
  }, [awardMode, onNavigate]);
  
  // Initialize speech recognition
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const SpeechRecognitionAPI = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (!SpeechRecognitionAPI) {
      console.warn('Speech recognition not supported');
      return;
    }
    
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      isListeningRef.current = false;
      setWaveformState('processing');
      handleTextQuery(transcript);
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      stopAnalyzing();
      setWaveformState((prev) => prev === 'listening' ? 'idle' : prev);
    };
    
    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      isListeningRef.current = false;
      stopAnalyzing();
      setWaveformState('idle');
    };
    
    recognitionRef.current = recognition;
    
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    };
  }, [handleTextQuery, stopAnalyzing]);

  // Notify parent of visualization state changes
  useEffect(() => {
    if (onVisualizationChange) {
      if (showVisualization && currentResponse?.visualization && currentResponse.visualization !== 'none') {
        onVisualizationChange({
          isOpen: true,
          visualization: currentResponse.visualization,
          visualizationData: currentResponse.visualizationData,
          title: currentResponse.title,
          isBuilding: waveformState === 'responding', // Building while AI is typing
        });
      } else {
        onVisualizationChange({
          isOpen: false,
          visualization: 'none',
          visualizationData: null,
          isBuilding: false,
        });
      }
    }
  }, [showVisualization, currentResponse, onVisualizationChange, waveformState]);

  // Handle typing complete callback from NarrativePane
  const handleTypingComplete = useCallback(() => {
    setTimeout(() => {
      setWaveformState('idle');
    }, 300);
  }, []);

  // Handle chip selection
  const handleChipSelect = useCallback((chip: DecisionChip) => {
    setSelectedChip(chip);
    setShowVisualization(false);
    setWaveformState('processing');
    
    // Simulate processing delay
    setTimeout(() => {
      const response = generateChipResponse(chip, awardMode);
      setCurrentResponse(response);
      setContentView('response');
      setDisplayMode('expanded');
      setWaveformState('responding');

      // Show visualization immediately with the response (synced with AI typing)
      if (response.visualization && response.visualization !== 'none') {
        setShowVisualization(true);
      }

      // Trigger navigation if intent exists
      if (response.intent) {
        setTimeout(() => onNavigate(response.intent!), 500);
      }
    }, 800);
  }, [awardMode, onNavigate]);

  // Toggle listening with audio analysis
  const toggleListening = useCallback(() => {
    // Check if speech recognition is supported
    if (!recognitionRef.current) {
      console.warn('Speech recognition not supported in this browser');
      return;
    }
    
    if (isListeningRef.current) {
      // Stop listening
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
      isListeningRef.current = false;
      stopAnalyzing();
      setWaveformState('idle');
    } else {
      // Start listening
      try {
        recognitionRef.current.start();
        isListeningRef.current = true;
        startAnalyzing();
        setWaveformState('listening');
      } catch (err) {
        console.warn('Speech recognition start error:', err);
        isListeningRef.current = false;
        setWaveformState('idle');
      }
    }
  }, [startAnalyzing, stopAnalyzing]);

  // Handle form submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      setWaveformState('processing');
      handleTextQuery(textInput);
      setTextInput('');
    }
  };

  // Reset to chips view - DON'T change perspective/mode, just clear highlights
  const handleBackToChips = () => {
    setContentView('chips');
    setSelectedChip(null);
    setCurrentResponse(null);
    setShowVisualization(false);
    setWaveformState('idle');
    
    // Reset 3D world highlights only - preserve current perspective and award mode
    onNavigate({ type: 'reset-highlights' });
  };

  // Handle waveform click
  const handleWaveformClick = () => {
    if (waveformState === 'idle') {
      toggleListening();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-y-0 left-0 z-[150] flex"
        initial={{ x: -400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -400, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        {/* Main Panel - Glassmorphic */}
        <div className={`
          relative h-full bg-background/80 backdrop-blur-xl border-r border-border/50
          flex flex-col transition-all duration-500 ease-out
          ${displayMode === 'expanded' ? 'w-[480px]' : 'w-[360px]'}
        `}>
          {/* Close button */}
          <motion.button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors z-10"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </motion.button>

          {/* Header - ADEO GPT */}
          <div className="p-6 border-b border-border/30">
            <motion.div
              className="flex items-center gap-3"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <h2 className="text-lg font-semibold text-gradient-gold">
                ADEO GPT
              </h2>
            </motion.div>
            <p className="text-xs text-muted-foreground mt-1">
              {awardMode === 'entities' ? 'Entity Awards Analysis' : 'Initiative Awards Analysis'}
            </p>
          </div>

          {/* Content Area - Scrollable */}
          <div className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              {contentView === 'chips' ? (
                <motion.div
                  key="chips-view"
                  className="flex flex-col h-full"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  {/* Spacer to push chips to bottom */}
                  <div className="flex-1" />
                  
                  {/* Decision Chips - positioned just above waveform */}
                  <div className="pb-4">
                    <DecisionChips
                      category={awardMode === 'entities' ? 'entity' : 'initiative'}
                      onChipSelect={handleChipSelect}
                      selectedChipId={selectedChip?.id}
                      isVisible={true}
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="response-view"
                  className="space-y-6"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  {/* Back button */}
                  <motion.button
                    onClick={handleBackToChips}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    whileHover={{ x: -4 }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back to prompts
                  </motion.button>

                  {/* Response content */}
                  {currentResponse && (
                    <>
                      <NarrativePane
                        title={currentResponse.title}
                        content={currentResponse.content}
                        edges={currentResponse.edges}
                        improvements={currentResponse.improvements}
                        isTyping={true}
                        onTypingComplete={handleTypingComplete}
                      />

                      {/* Visualization Panel moved to Index.tsx for responsive 3D world */}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Section - Waveform + Input */}
          <div className="border-t border-border/30 bg-background/80 backdrop-blur-sm">
            {/* Organic Waveform - now voice reactive */}
            <OrganicWaveform 
              state={waveformState} 
              audioLevel={audioLevel}
              onClick={handleWaveformClick}
            />

            {/* Input Area */}
            <div className="px-4 pb-4">
              <AnimatePresence mode="wait">
                {showTextInput ? (
                  <motion.form 
                    key="text-input"
                    onSubmit={handleSubmit} 
                    className="flex items-center gap-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                  >
                    <input
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Ask about entities or initiatives..."
                      className="flex-1 bg-muted/50 border border-border/50 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                      autoFocus
                    />
                    <motion.button
                      type="button"
                      onClick={() => setShowTextInput(false)}
                      className="p-2.5 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Mic className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      type="submit"
                      disabled={!textInput.trim()}
                      className="p-2.5 rounded-full bg-primary text-primary-foreground disabled:opacity-50"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Send className="w-4 h-4" />
                    </motion.button>
                  </motion.form>
                ) : (
                  <motion.div 
                    key="voice-controls"
                    className="flex items-center justify-center gap-4"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                  >
                    <motion.button
                      onClick={() => setShowTextInput(true)}
                      className="p-2.5 rounded-full bg-muted/50 hover:bg-muted text-muted-foreground transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Keyboard className="w-4 h-4" />
                    </motion.button>
                    
                    <motion.button
                      onClick={toggleListening}
                      className={`p-4 rounded-full transition-all ${
                        waveformState === 'listening' 
                          ? 'bg-red-500 text-white shadow-lg shadow-red-500/30' 
                          : 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/30'
                      }`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      animate={waveformState === 'listening' ? { 
                        boxShadow: ['0 0 0 0 rgba(239, 68, 68, 0.4)', '0 0 0 20px rgba(239, 68, 68, 0)', '0 0 0 0 rgba(239, 68, 68, 0)']
                      } : {}}
                      transition={{ duration: 1.5, repeat: waveformState === 'listening' ? Infinity : 0 }}
                    >
                      {waveformState === 'listening' ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
