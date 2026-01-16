/**
 * AI Navigation System - Central state management for AI↔3D world interactions
 * 
 * This hook provides a robust, extensible architecture for complex AI-driven
 * navigation scenarios including:
 * - Multi-entity comparisons
 * - Sector-wide insights and highlighting
 * - Maturity level filtering
 * - Tier-based filtering
 * - Custom entity/criterion focus
 */

import { useState, useCallback, useMemo } from 'react';
import { Entity, entities } from '@/data/assessmentData';
import { getEntitySector } from '@/components/exploration/ExplorationScene';

// Navigation intent types - extensible for future use cases
export type AINavigationType = 
  | 'overview'           // Reset to default view
  | 'entity'            // Focus single entity
  | 'entity-compare'    // Compare multiple entities
  | 'sector-highlight'  // Highlight all entities in a sector
  | 'sector-compare'    // Compare multiple sectors
  | 'tier-filter'       // Filter to specific tier(s)
  | 'maturity-view'     // Switch to maturity perspective
  | 'criterion'         // Focus on a criterion
  | 'pillar'            // Focus on a pillar
  | 'perspective-switch' // Just change perspective
  | 'reset-highlights'; // Clear highlights without changing perspective

// Highlight mode determines how entities are rendered
export type HighlightMode = 
  | 'none'              // Normal rendering
  | 'compare'           // Compare selected entities (highlight + fade others)
  | 'sector'            // Highlight sector with amber pulse
  | 'tier'              // Highlight specific tier(s)
  | 'filter';           // Show only matching, hide others

// Complete navigation intent interface
export interface NavigationIntent {
  type: AINavigationType;
  // Single target (entity/criterion/pillar/sector/tier ID)
  target?: string;
  // Multiple targets for comparisons
  targets?: string[];
  // Target perspective to switch to
  perspective?: 'entities' | 'framework' | 'overview' | 'sectors' | 'maturity';
  // How to highlight entities
  highlightMode?: HighlightMode;
  // Whether to fade non-highlighted entities
  fadeOthers?: boolean;
  // Camera positioning
  position?: [number, number, number];
  lookAt?: [number, number, number];
}

// State for 3D world rendering - passed to ExplorationScene
export interface AI3DState {
  // Entities to highlight (by ID)
  highlightedEntityIds: string[];
  // Sector to highlight (by sector ID)
  highlightedSector: string | null;
  // Tiers to show (if filtering)
  highlightedTiers: string[];
  // Whether to fade non-highlighted entities
  fadeOthers: boolean;
  // Current highlight mode
  highlightMode: HighlightMode;
  // Comparison mode - shows connecting beams between entities
  isComparing: boolean;
}

const initialState: AI3DState = {
  highlightedEntityIds: [],
  highlightedSector: null,
  highlightedTiers: [],
  fadeOthers: false,
  highlightMode: 'none',
  isComparing: false,
};

export function useAINavigation() {
  const [state, setState] = useState<AI3DState>(initialState);
  
  // Reset all highlights
  const resetHighlights = useCallback(() => {
    setState(initialState);
  }, []);
  
  // Process a navigation intent and update state accordingly
  const processIntent = useCallback((intent: NavigationIntent): {
    targetPerspective?: string;
    targetAwardMode?: 'entities' | 'initiatives';
    cameraTarget?: { position: [number, number, number]; lookAt: [number, number, number] };
  } => {
    const result: ReturnType<typeof processIntent> = {};
    
    // Handle reset-highlights first (doesn't change perspective)
    if (intent.type === 'reset-highlights') {
      resetHighlights();
      return {};
    }
    
    // Default: reset state before applying new intent
    let newState: AI3DState = { ...initialState };
    
    switch (intent.type) {
      case 'overview':
        // Just reset to overview - no highlights
        result.targetPerspective = intent.perspective || 'overview';
        break;
        
      case 'entity':
        // Highlight single entity
        if (intent.target) {
          newState.highlightedEntityIds = [intent.target];
          newState.fadeOthers = intent.fadeOthers ?? false;
          newState.highlightMode = intent.fadeOthers ? 'filter' : 'none';
        }
        result.targetPerspective = intent.perspective || 'entities';
        break;
        
      case 'entity-compare':
        // Compare multiple entities - highlight them, fade others
        if (intent.targets && intent.targets.length > 0) {
          newState.highlightedEntityIds = intent.targets;
          newState.fadeOthers = intent.fadeOthers ?? true;
          newState.highlightMode = 'compare';
          newState.isComparing = true;
        }
        result.targetPerspective = intent.perspective || 'entities';
        result.targetAwardMode = 'entities';
        break;
        
      case 'sector-highlight':
        // Highlight all entities in a sector
        if (intent.target) {
          newState.highlightedSector = intent.target;
          // Find all entities in this sector
          const sectorEntityIds = entities
            .filter(e => getEntitySector(e.name) === intent.target)
            .map(e => e.id);
          newState.highlightedEntityIds = sectorEntityIds;
          newState.fadeOthers = intent.fadeOthers ?? true;
          newState.highlightMode = 'sector';
        }
        result.targetPerspective = intent.perspective || 'sectors';
        break;
        
      case 'sector-compare':
        // Compare entities across multiple sectors
        if (intent.targets && intent.targets.length > 0) {
          const sectorEntityIds = entities
            .filter(e => {
              const sector = getEntitySector(e.name);
              return sector && intent.targets!.includes(sector);
            })
            .map(e => e.id);
          newState.highlightedEntityIds = sectorEntityIds;
          newState.fadeOthers = intent.fadeOthers ?? true;
          newState.highlightMode = 'compare';
          newState.isComparing = true;
        }
        result.targetPerspective = intent.perspective || 'sectors';
        break;
        
      case 'tier-filter':
        // Filter to specific tier(s)
        if (intent.target) {
          newState.highlightedTiers = [intent.target];
          const tierEntityIds = entities
            .filter(e => e.tier === intent.target)
            .map(e => e.id);
          newState.highlightedEntityIds = tierEntityIds;
          newState.fadeOthers = intent.fadeOthers ?? true;
          newState.highlightMode = 'tier';
        }
        result.targetPerspective = intent.perspective || 'entities';
        break;
        
      case 'maturity-view':
        result.targetPerspective = 'maturity';
        result.targetAwardMode = 'entities';
        break;
        
      case 'criterion':
      case 'pillar':
        result.targetPerspective = 'framework';
        break;
        
      case 'perspective-switch':
        result.targetPerspective = intent.perspective;
        break;
    }
    
    // Apply camera target if provided
    if (intent.position && intent.lookAt) {
      result.cameraTarget = { position: intent.position, lookAt: intent.lookAt };
    }
    
    setState(newState);
    return result;
  }, [resetHighlights]);
  
  // Compute derived state for entity rendering
  const getEntityRenderState = useCallback((entityId: string): {
    isHighlighted: boolean;
    isFaded: boolean;
    isInComparison: boolean;
    highlightColor?: string;
  } => {
    const isHighlighted = state.highlightedEntityIds.includes(entityId);
    const isFaded = state.fadeOthers && !isHighlighted && state.highlightedEntityIds.length > 0;
    const isInComparison = state.isComparing && isHighlighted;
    
    // Sector highlight gets amber color
    let highlightColor: string | undefined;
    if (state.highlightMode === 'sector' && isHighlighted) {
      highlightColor = '#f59e0b'; // Amber
    }
    
    return { isHighlighted, isFaded, isInComparison, highlightColor };
  }, [state]);
  
  return {
    state,
    processIntent,
    resetHighlights,
    getEntityRenderState,
  };
}

// Type export for components that need it
export type AINavigationHook = ReturnType<typeof useAINavigation>;
