import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { Theme, deepMerge } from '@/themes/types';
import { themes, defaultTheme } from '@/themes';

interface ThemeContextValue {
  theme: Theme;
  themeId: string;
  setTheme: (themeId: string) => void;
  overrides: Partial<Theme>;
  setOverrides: (overrides: Partial<Theme>) => void;
  computedTheme: Theme;
  resetOverrides: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Load from localStorage or use defaults
  const [themeId, setThemeId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || defaultTheme;
    }
    return defaultTheme;
  });
  
  const [overrides, setOverrides] = useState<Partial<Theme>>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('themeOverrides');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return {};
        }
      }
    }
    return {};
  });

  // Ensure theme exists, fallback to default
  const baseTheme = themes[themeId] || themes[defaultTheme];
  
  // Compute merged theme
  const computedTheme = useMemo(() => 
    deepMerge(baseTheme, overrides), 
    [baseTheme, overrides]
  );

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('theme', themeId);
    localStorage.setItem('themeOverrides', JSON.stringify(overrides));
  }, [themeId, overrides]);

  // Sync theme to CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    
    // Background
    root.style.setProperty('--theme-bg-base', computedTheme.background.baseColor);
    
    // Typography
    root.style.setProperty('--theme-text', computedTheme.typography.textColor);
    root.style.setProperty('--theme-text-muted', computedTheme.typography.mutedColor);
    root.style.setProperty('--theme-accent', computedTheme.accent.primary);
    root.style.setProperty('--theme-accent-secondary', computedTheme.accent.secondary);
    
    // Panels
    root.style.setProperty('--theme-panel-bg', computedTheme.panels.background);
    root.style.setProperty('--theme-panel-border', computedTheme.panels.border);
    root.style.setProperty('--theme-panel-blur', `${computedTheme.panels.backdropBlur}px`);
    
    // Tier colors
    root.style.setProperty('--theme-tier-emerging', computedTheme.tierColors.emerging);
    root.style.setProperty('--theme-tier-progressing', computedTheme.tierColors.progressing);
    root.style.setProperty('--theme-tier-advanced', computedTheme.tierColors.advanced);
    root.style.setProperty('--theme-tier-leading', computedTheme.tierColors.leading);
    root.style.setProperty('--theme-tier-top', computedTheme.tierColors.top);
    root.style.setProperty('--theme-tier-high', computedTheme.tierColors.high);
    root.style.setProperty('--theme-tier-medium', computedTheme.tierColors.medium);
    root.style.setProperty('--theme-tier-low', computedTheme.tierColors.low);
    
    // Maturity colors
    Object.entries(computedTheme.maturityColors).forEach(([level, color]) => {
      root.style.setProperty(`--theme-maturity-${level.toLowerCase()}`, color);
    });
    
    // Update body background for gradient backgrounds
    if (computedTheme.background.type === 'gradient' && computedTheme.background.gradientColors) {
      const gradientDir = computedTheme.background.gradientDirection || 'to bottom';
      document.body.style.background = `linear-gradient(${gradientDir}, ${computedTheme.background.gradientColors.join(', ')})`;
    } else {
      document.body.style.background = computedTheme.background.baseColor;
    }
  }, [computedTheme]);

  const resetOverrides = () => {
    setOverrides({});
  };

  const handleSetTheme = (newThemeId: string) => {
    if (themes[newThemeId]) {
      setThemeId(newThemeId);
    }
  };

  const value: ThemeContextValue = {
    theme: baseTheme,
    themeId,
    setTheme: handleSetTheme,
    overrides,
    setOverrides,
    computedTheme,
    resetOverrides,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// Hook to get specific theme values
export const useThemeValue = <K extends keyof Theme>(key: K): Theme[K] => {
  const { computedTheme } = useTheme();
  return computedTheme[key];
};

export default ThemeContext;
