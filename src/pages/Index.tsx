import { useState, useCallback, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import IntroScene from '@/components/introduction/IntroScene';
import InitiativeIntroScene from '@/components/introduction/InitiativeIntroScene';
import ExplorationScene, { ExplorationPerspective, getEntityPosition, MaturityLevel } from '@/components/exploration/ExplorationScene';
import PerspectiveSwitcher from '@/components/exploration/PerspectiveSwitcher';
import ImmersiveDetailView from '@/components/exploration/ImmersiveDetailView';
import InitiativeScene from '@/components/exploration/InitiativeScene';
import InitiativePerspectiveSwitcher from '@/components/exploration/InitiativePerspectiveSwitcher';
import InitiativeDetailView from '@/components/exploration/InitiativeDetailView';
import AwardModeSwitcher, { AwardMode } from '@/components/ui/AwardModeSwitcher';
import InitiativeLensSwitcher, { InitiativeLens } from '@/components/ui/InitiativeLensSwitcher';
import NavigationHUD from '@/components/ui/NavigationHUD';
import HoverEntityHUD from '@/components/ui/HoverEntityHUD';
import MistyOrb from '@/components/ui/MistyOrb';
import CameraControls from '@/components/ui/CameraControls';
import NexusIntelligence from '@/components/nexus/NexusIntelligence';
import VisualizationPanel from '@/components/nexus/VisualizationPanel';
import HighlightedEntitiesHUD from '@/components/ui/HighlightedEntitiesHUD';
import { sectorDefinitions } from '@/components/exploration/ExplorationScene';
import { WarpTransition } from '@/components/three/WarpTransition';
import { useWarpTransition } from '@/hooks/useWarpTransition';
import { Entity, Criterion, Pillar, entities, criteria, pillars } from '@/data/assessmentData';
import { Initiative, InitiativePerspective, getInitiativesByAwardType } from '@/data/initiativeData';

type AppPhase = 'introduction' | 'exploration' | 'initiative-intro';

const Index = () => {
  // Phase management
  const [phase, setPhase] = useState<AppPhase>('introduction');
  
  // Award mode (entities vs initiatives)
  const [awardMode, setAwardMode] = useState<AwardMode>('entities');
  
  // Track if user has seen initiative intro
  const [hasSeenInitiativeIntro, setHasSeenInitiativeIntro] = useState(false);
  
  // Orb trigger state
  const [showOrbTrigger, setShowOrbTrigger] = useState(false);
  
  // Ref for OrbitControls to pass to CameraControls
  const orbitControlsRef = useRef<any>(null);
  
  // Warp transition hook
  const { phase: warpPhase, isActive: isWarping, startWarp } = useWarpTransition();
  
  // Entity exploration state
  const [perspective, setPerspective] = useState<ExplorationPerspective>('maturity');
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [selectedCriterion, setSelectedCriterion] = useState<Criterion | null>(null);
  const [selectedPillar, setSelectedPillar] = useState<Pillar | null>(null);
  const [selectedMaturityLevel, setSelectedMaturityLevel] = useState<MaturityLevel | null>(null);
  const [cameraTarget, setCameraTarget] = useState<{ position: [number, number, number]; lookAt: [number, number, number] } | null>(null);
  
  // Initiative exploration state
  const [initiativePerspective, setInitiativePerspective] = useState<InitiativePerspective>('strategic-impact');
  const [selectedInitiative, setSelectedInitiative] = useState<Initiative | null>(null);
  const [initiativeCameraTarget, setInitiativeCameraTarget] = useState<{ position: [number, number, number]; lookAt: [number, number, number] } | null>(null);
  const [initiativeLens, setInitiativeLens] = useState<InitiativeLens>('score');
  
  // Shared state
  const [showAI, setShowAI] = useState(false);
  const [showDetailView, setShowDetailView] = useState(false);
  
  // Hovered item state for HUD display
  const [hoveredItem, setHoveredItem] = useState<{ name: string; score: number } | null>(null);
  
  // Visualization panel state (lifted from NexusIntelligence for responsive 3D world)
  const [visualizationState, setVisualizationState] = useState<{
    isOpen: boolean;
    visualization: 'spider' | 'gauge' | 'maturity' | 'none';
    visualizationData: any;
    title?: string;
    isBuilding?: boolean; // True while AI is typing
  }>({ isOpen: false, visualization: 'none', visualizationData: null, isBuilding: false });
  
  const stats = useMemo(() => ({
    totalEntities: entities.length,
    avgScore: entities.reduce((sum, e) => sum + e.overallScore, 0) / entities.length,
    topPerformers: entities.filter(e => e.tier === 'top').length,
    criteria: criteria.length,
  }), []);

  // Handlers - Entity Mode
  const handleIntroComplete = useCallback(() => {
    setPhase('exploration');
    // Show orb on next tick after exploration UI is laid out
    setTimeout(() => {
      setShowOrbTrigger(true);
    }, 100);
  }, []);

  const handleInitiativeIntroComplete = useCallback(() => {
    setHasSeenInitiativeIntro(true);
    setPhase('exploration');
    setAwardMode('initiatives');
    // Show orb on next tick after exploration UI is laid out
    setTimeout(() => {
      setShowOrbTrigger(true);
    }, 100);
  }, []);

  const handleBackToIntro = useCallback(() => {
    setPhase('introduction');
    setSelectedEntity(null);
    setSelectedCriterion(null);
    setCameraTarget(null);
    setShowDetailView(false);
    setSelectedInitiative(null);
    setInitiativeCameraTarget(null);
  }, []);

  const handleEntitySelect = useCallback((entity: Entity | null) => {
    if (entity) {
      setSelectedEntity(entity);
      setSelectedCriterion(null);
      
      const entityPos = getEntityPosition(entity, perspective);
      setCameraTarget({
        position: [entityPos[0] + 5, entityPos[1] + 3, entityPos[2] + 15],
        lookAt: entityPos,
      });
      
      setTimeout(() => {
        setShowDetailView(true);
      }, 600);
    } else {
      setShowDetailView(false);
      setSelectedEntity(null);
      setCameraTarget(null);
    }
  }, [perspective]);

  const handleCriterionSelect = useCallback((criterion: Criterion | null) => {
    if (criterion) {
      setSelectedCriterion(criterion);
      setSelectedEntity(null);
      
      setTimeout(() => {
        setShowDetailView(true);
      }, 600);
    } else {
      setShowDetailView(false);
      setSelectedCriterion(null);
      setCameraTarget(null);
    }
  }, []);

  const handleCloseDetail = useCallback(() => {
    setShowDetailView(false);
    
    setTimeout(() => {
      setSelectedEntity(null);
      setSelectedCriterion(null);
      setSelectedPillar(null);
      setSelectedMaturityLevel(null);
      setCameraTarget(null);
      setSelectedInitiative(null);
      setInitiativeCameraTarget(null);
    }, 300);
  }, []);

  const handleMaturityLevelSelect = useCallback((level: MaturityLevel | null) => {
    if (level) {
      setSelectedMaturityLevel(level);
      setSelectedEntity(null);
      setSelectedCriterion(null);
      setSelectedPillar(null);
      setShowDetailView(true);
    } else {
      setShowDetailView(false);
      setSelectedMaturityLevel(null);
    }
  }, []);

  const handlePillarSelect = useCallback((pillar: Pillar | null) => {
    if (pillar) {
      setSelectedPillar(pillar);
      setSelectedEntity(null);
      setSelectedCriterion(null);
      setShowDetailView(true);
    } else {
      setShowDetailView(false);
      setSelectedPillar(null);
    }
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedEntity(null);
    setSelectedCriterion(null);
    setCameraTarget(null);
    setShowDetailView(false);
    setSelectedInitiative(null);
    setInitiativeCameraTarget(null);
  }, []);

  const handlePerspectiveChange = useCallback((newPerspective: ExplorationPerspective) => {
    setPerspective(newPerspective);
    setSelectedEntity(null);
    setSelectedCriterion(null);
    setCameraTarget(null);
    setShowDetailView(false);
  }, []);

  // Handlers - Initiative Mode
  const handleInitiativeSelect = useCallback((initiative: Initiative | null) => {
    if (initiative) {
      setSelectedInitiative(initiative);
      
      // Simple camera target - carousel handles positioning
      setInitiativeCameraTarget({
        position: [8, 10, 25],
        lookAt: [0, 0, 0],
      });
      
      setTimeout(() => {
        setShowDetailView(true);
      }, 600);
    } else {
      setShowDetailView(false);
      setSelectedInitiative(null);
      setInitiativeCameraTarget(null);
    }
  }, []);

  const handleInitiativePerspectiveChange = useCallback((newPerspective: InitiativePerspective) => {
    setInitiativePerspective(newPerspective);
    setSelectedInitiative(null);
    setInitiativeCameraTarget(null);
    setShowDetailView(false);
  }, []);

  // Flip transition state
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipPhase, setFlipPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [pendingMode, setPendingMode] = useState<AwardMode | null>(null);

  // Award Mode Change Handler - Now uses 3D flip transition
  const handleAwardModeChange = useCallback((mode: AwardMode) => {
    if (mode === awardMode || isFlipping) return;
    
    // Reset selections before transition
    setSelectedEntity(null);
    setSelectedCriterion(null);
    setSelectedPillar(null);
    setSelectedMaturityLevel(null);
    setCameraTarget(null);
    setSelectedInitiative(null);
    setInitiativeCameraTarget(null);
    setShowDetailView(false);
    
    // Reset perspectives to default when switching
    if (mode === 'entities') {
      setPerspective('maturity');
    } else {
      setInitiativePerspective('strategic-impact');
    }
    
    // If switching to initiatives for the first time, show intro with flip
    if (mode === 'initiatives' && !hasSeenInitiativeIntro) {
      setIsFlipping(true);
      setFlipPhase('out');
      setPendingMode(mode);
      
      // At midpoint, switch to intro
      setTimeout(() => {
        setPhase('initiative-intro');
        setFlipPhase('in');
      }, 400);
      
      // Complete transition
      setTimeout(() => {
        setIsFlipping(false);
        setFlipPhase('idle');
        setPendingMode(null);
      }, 800);
      return;
    }
    
    // Regular flip transition
    setIsFlipping(true);
    setFlipPhase('out');
    setPendingMode(mode);
    
    // At midpoint (400ms), swap the content
    setTimeout(() => {
      setAwardMode(mode);
      setFlipPhase('in');
    }, 400);
    
    // Complete transition
    setTimeout(() => {
      setIsFlipping(false);
      setFlipPhase('idle');
      setPendingMode(null);
    }, 800);
  }, [awardMode, isFlipping, hasSeenInitiativeIntro]);

  // AI Navigation states for 3D world control
  const [compareEntities, setCompareEntities] = useState<string[]>([]);
  const [highlightedSector, setHighlightedSector] = useState<string | null>(null);
  const [fadeOthers, setFadeOthers] = useState(false);

  const handleAINavigate = useCallback((intent: { 
    type: string; 
    target?: string; 
    targets?: string[];
    perspective?: string;
    highlightMode?: string;
    fadeOthers?: boolean;
    position?: [number, number, number]; 
    lookAt?: [number, number, number];
  }) => {
    // Handle reset-highlights - preserve current mode and perspective, but reset camera
    if (intent.type === 'reset-highlights') {
      setCompareEntities([]);
      setHighlightedSector(null);
      setFadeOthers(false);
      setCameraTarget(null); // Reset camera to default position
      return; // Don't change anything else
    }
    
    setShowDetailView(false);
    
    // Reset previous highlights for new navigation
    setCompareEntities([]);
    setHighlightedSector(null);
    setFadeOthers(false);
    
    if (intent.position && intent.lookAt) {
      setCameraTarget({ position: intent.position, lookAt: intent.lookAt });
    }

    // Handle multi-entity comparison mode - MUST switch to entities mode first
    if (intent.type === 'entity-compare' && intent.targets) {
      setAwardMode('entities');
      setPerspective('overview');
      setCompareEntities(intent.targets);
      setFadeOthers(intent.fadeOthers ?? true);
      return; // Don't process further
    }

    // Handle sector highlighting
    if (intent.type === 'sector-highlight' && intent.target) {
      setAwardMode('entities');
      setPerspective('sectors');
      setHighlightedSector(intent.target);
      setFadeOthers(intent.fadeOthers ?? true);
      return;
    }

    // Handle sector comparison (highlight entities from both sectors)
    if (intent.type === 'sector-compare' && intent.targets) {
      setAwardMode('entities');
      setPerspective('sectors');
      // Find all entities in both sectors and highlight them
      const sectorEntityIds: string[] = [];
      intent.targets.forEach(sectorId => {
        const sectorEntities = entities.filter(e => {
          // Import getEntitySector or check sector mapping inline
          const sectorMappings: Record<string, string[]> = {
            'education': ['Department of Education and Knowledge', 'Abu Dhabi Centre for Technical and Vocational Education and Training',
              'Abu Dhabi Vocational Education and Training Institute', 'Institute of Applied Technology', 'Khalifa University',
              'Sorbonne University Abu Dhabi', 'Mohamed Bin Zayed University for Humanities', 'Rabdan Academy'],
            'health': ['Department of Health', 'Abu Dhabi Public Health Center'],
          };
          return sectorMappings[sectorId]?.includes(e.name);
        });
        sectorEntityIds.push(...sectorEntities.map(e => e.id));
      });
      setCompareEntities(sectorEntityIds);
      setFadeOthers(intent.fadeOthers ?? true);
      return;
    }

    // Handle maturity view
    if (intent.type === 'maturity-view') {
      setAwardMode('entities');
      setPerspective('maturity');
      return;
    }
    
    // Handle tier filtering
    if (intent.type === 'tier' && intent.target) {
      setAwardMode('entities');
      if (intent.perspective) {
        setPerspective(intent.perspective as ExplorationPerspective);
      }
      // Highlight entities of this tier
      const tierEntityIds = entities.filter(e => e.tier === intent.target).map(e => e.id);
      setCompareEntities(tierEntityIds);
      setFadeOthers(intent.fadeOthers ?? true);
      return;
    }

    // Handle perspective switching (may be combined with other intents)
    if (intent.perspective) {
      if (['overview', 'sectors', 'maturity'].includes(intent.perspective)) {
        setAwardMode('entities');
        setPerspective(intent.perspective as ExplorationPerspective);
      }
    }

    // Handle entity focus (zoom & highlight without opening detail panel)
    if (intent.type === 'entity-focus' && intent.target) {
      setAwardMode('entities');
      setPerspective('overview');
      setCompareEntities([intent.target]);
      setFadeOthers(true);
      // Position camera to zoom in on the entity
      const entity = entities.find(e => e.id === intent.target);
      if (entity && intent.position && intent.lookAt) {
        setCameraTarget({ position: intent.position, lookAt: intent.lookAt });
      }
      return;
    }

    // Handle entity/tier navigation (opens detail panel)
    if (intent.type === 'entity') {
      setAwardMode('entities');
      if (!intent.perspective) setPerspective('overview');
      
      if (intent.target) {
        const entity = entities.find(e => e.id === intent.target);
        if (entity) {
          setSelectedEntity(entity);
          setTimeout(() => setShowDetailView(true), 800);
        }
      }
    } else if (intent.type === 'overview') {
      // Just switch to overview - don't force award mode change
      setPerspective('overview');
    }
  }, []);

  // Render Introduction Phase
  if (phase === 'introduction') {
    return <IntroScene onComplete={handleIntroComplete} />;
  }

  // Render Initiative Introduction Phase
  if (phase === 'initiative-intro') {
    return <InitiativeIntroScene onComplete={handleInitiativeIntroComplete} />;
  }

  // Render Exploration Phase
  return (
    <div className="fixed inset-0 bg-transparent overflow-hidden" style={{ perspective: '1200px' }}>

      {/* Award Mode Switcher - Top Center */}
      <AnimatePresence>
        {!showDetailView && (
          <AwardModeSwitcher
            mode={awardMode}
            onModeChange={handleAwardModeChange}
            isWarping={isFlipping}
          />
        )}
      </AnimatePresence>

      {/* Visual flip overlay - purely decorative, doesn't affect Canvas */}
      <AnimatePresence>
        {isFlipping && (
          <motion.div
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </AnimatePresence>

      {/* 3D Canvas - NO CSS 3D transforms to avoid distortion */}
      <AnimatePresence mode="wait">
        <motion.div
          key={awardMode}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {awardMode === 'entities' ? (
            <ExplorationScene
              perspective={perspective}
              onPerspectiveChange={handlePerspectiveChange}
              onEntitySelect={handleEntitySelect}
              onCriterionSelect={handleCriterionSelect}
              onPillarSelect={handlePillarSelect}
              onMaturityLevelSelect={handleMaturityLevelSelect}
              selectedEntity={selectedEntity}
              selectedCriterion={selectedCriterion}
              selectedPillar={selectedPillar}
              selectedMaturityLevel={selectedMaturityLevel}
              cameraTarget={cameraTarget}
              compareEntities={compareEntities}
              highlightedSector={highlightedSector}
              fadeOthers={fadeOthers}
              controlsRef={orbitControlsRef}
              aiPanelOpen={showAI}
              visualizationPanelOpen={visualizationState.isOpen}
              onHoverEntity={(entity) => setHoveredItem(entity ? { name: entity.name, score: entity.overallScore } : null)}
            />
          ) : (
            <InitiativeScene
              perspective={initiativePerspective}
              onPerspectiveChange={handleInitiativePerspectiveChange}
              onInitiativeSelect={handleInitiativeSelect}
              selectedInitiative={selectedInitiative}
              cameraTarget={initiativeCameraTarget}
              lens={initiativeLens}
              onHoverInitiative={(initiative) => setHoveredItem(initiative ? { name: initiative.name, score: initiative.overallScore } : null)}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Initiative Lens Switcher - only show in initiatives mode */}
      <AnimatePresence>
        {!showDetailView && awardMode === 'initiatives' && (
          <InitiativeLensSwitcher
            lens={initiativeLens}
            onLensChange={setInitiativeLens}
          />
        )}
      </AnimatePresence>

      {/* Navigation HUD - hide when detail view is open */}
      <AnimatePresence>
        {!showDetailView && (
          <NavigationHUD
            onResetView={handleResetView}
            onToggleAI={() => setShowAI(!showAI)}
            showAI={showAI}
            stats={stats}
            onBackToIntro={handleBackToIntro}
          />
        )}
      </AnimatePresence>

      {/* Perspective Switcher - Conditional based on award mode */}
      <AnimatePresence>
        {!showDetailView && awardMode === 'entities' && (
          <PerspectiveSwitcher
            perspective={perspective}
            onPerspectiveChange={handlePerspectiveChange}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!showDetailView && awardMode === 'initiatives' && (
          <InitiativePerspectiveSwitcher
            perspective={initiativePerspective}
            onPerspectiveChange={handleInitiativePerspectiveChange}
          />
        )}
      </AnimatePresence>

      {/* Hover Entity/Initiative HUD - shows name at bottom when hovering */}
      <HoverEntityHUD
        entityName={hoveredItem?.name || null}
        entityScore={hoveredItem?.score || null}
        visible={!!hoveredItem && !showDetailView}
      />

      {/* Camera Controls - show when not in detail view */}
      {!showDetailView && (
        <CameraControls controlsRef={orbitControlsRef} />
      )}

      {/* Misty Orb AI Trigger - always show after intro completes, hidden when AI panel is open */}
      {showOrbTrigger && !showAI && (
        <MistyOrb
          onClick={() => setShowAI(true)}
          isActive={false}
        />
      )}

      {/* Entity Detail View */}
      <AnimatePresence>
        {showDetailView && awardMode === 'entities' && (
          <ImmersiveDetailView
            entity={selectedEntity}
            criterion={selectedCriterion}
            pillar={selectedPillar}
            maturityLevel={selectedMaturityLevel}
            onClose={handleCloseDetail}
          />
        )}
      </AnimatePresence>

      {/* Initiative Detail View */}
      <AnimatePresence>
        {showDetailView && awardMode === 'initiatives' && selectedInitiative && (
          <InitiativeDetailView
            initiative={selectedInitiative}
            onClose={handleCloseDetail}
          />
        )}
      </AnimatePresence>

      {/* Highlighted Entities HUD - shows when multiple entities overlap in sector/compare mode */}
      {(() => {
        // Calculate highlighted entities
        const highlightedEntities = highlightedSector
          ? entities.filter(e => sectorDefinitions[highlightedSector]?.entities.includes(e.name))
          : compareEntities.length > 0
          ? entities.filter(e => compareEntities.includes(e.id))
          : [];
        
        // Smart HUD visibility: Only show if >1 entity AND entities are close enough to overlap
        const shouldShowHUD = (() => {
          if (highlightedEntities.length <= 1) return false;
          
          // Calculate positions and check for proximity (overlap risk)
          const positions = highlightedEntities.map(e => getEntityPosition(e, perspective));
          const PROXIMITY_THRESHOLD = 10; // Units in 3D space - entities closer than this may overlap
          
          // Check if any two entities are within proximity threshold
          for (let i = 0; i < positions.length; i++) {
            for (let j = i + 1; j < positions.length; j++) {
              const dx = positions[i][0] - positions[j][0];
              const dy = positions[i][1] - positions[j][1];
              const dz = positions[i][2] - positions[j][2];
              const distance = Math.sqrt(dx*dx + dy*dy + dz*dz);
              if (distance < PROXIMITY_THRESHOLD) return true;
            }
          }
          return false;
        })();
        
        // Sector colors for color-coding in HUD
        const sectorColors: Record<string, string> = {
          'economic-development': '#c9a227',
          'finance': '#14b8a6',
          'health': '#22c55e',
          'education': '#3b82f6',
          'community': '#a855f7',
          'infrastructure': '#f97316',
          'energy': '#10b981',
          'culture': '#ec4899',
          'safety': '#ef4444',
          'government-enablement': '#6366f1',
        };
        
        // Get sector for an entity
        const getSectorForEntity = (entity: Entity) => {
          for (const [sectorId, sectorDef] of Object.entries(sectorDefinitions)) {
            if (sectorDef.entities.includes(entity.name)) {
              return {
                id: sectorId,
                name: sectorDef.name,
                color: sectorColors[sectorId] || '#888888'
              };
            }
          }
          return null;
        };
        
        return (
          <HighlightedEntitiesHUD
            entities={highlightedEntities}
            sectorName={highlightedSector ? sectorDefinitions[highlightedSector]?.name : undefined}
            onEntityClick={(entity) => {
              const entityPos = getEntityPosition(entity, perspective);
              setCameraTarget({
                position: [entityPos[0] + 3, entityPos[1] + 2, entityPos[2] + 10],
                lookAt: entityPos,
              });
            }}
            onClose={() => {
              setCompareEntities([]);
              setHighlightedSector(null);
              setFadeOthers(false);
              setCameraTarget(null);
            }}
            isVisible={shouldShowHUD && showAI}
            comparisonMode={compareEntities.length > 1 && !highlightedSector}
            getSectorForEntity={getSectorForEntity}
          />
        );
      })()}

      {/* Nexus Intelligence Panel */}
      <NexusIntelligence
        isOpen={showAI}
        onClose={() => {
          // Reset 3D world highlights and camera when closing the panel
          setCompareEntities([]);
          setHighlightedSector(null);
          setFadeOthers(false);
          setCameraTarget(null); // Reset camera to default position
          setVisualizationState({ isOpen: false, visualization: 'none', visualizationData: null });
          setShowAI(false);
        }}
        onNavigate={handleAINavigate}
        awardMode={awardMode}
        selectedEntity={selectedEntity}
        selectedInitiative={selectedInitiative}
        onVisualizationChange={setVisualizationState}
      />

      {/* Visualization Panel - anchored to right, responsive to AI panel */}
      <VisualizationPanel
        isOpen={visualizationState.isOpen}
        visualization={visualizationState.visualization}
        visualizationData={visualizationState.visualizationData}
        title={visualizationState.title}
        onClose={() => setVisualizationState({ isOpen: false, visualization: 'none', visualizationData: null, isBuilding: false })}
        isBuilding={visualizationState.isBuilding}
      />
    </div>
  );
};

export default Index;
