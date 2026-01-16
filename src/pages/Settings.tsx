import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Palette, Sun, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '@/contexts/ThemeContext';
import { themeOptions } from '@/themes';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const Settings = () => {
  const navigate = useNavigate();
  const { themeId, setTheme, overrides, setOverrides, computedTheme, resetOverrides } = useTheme();
  
  const [primaryColor, setPrimaryColor] = useState(overrides.accent?.primary || computedTheme.accent.primary);
  const [secondaryColor, setSecondaryColor] = useState(overrides.accent?.secondary || computedTheme.accent.secondary);
  const [bgType, setBgType] = useState(overrides.background?.type || computedTheme.background.type);

  const handleBgTypeChange = (type: 'solid' | 'gradient' | 'layered') => {
    setBgType(type);
    setOverrides({
      ...overrides,
      background: { ...computedTheme.background, type }
    });
  };

  const handlePrimaryColorChange = (color: string) => {
    setPrimaryColor(color);
    setOverrides({
      ...overrides,
      accent: { ...computedTheme.accent, primary: color }
    });
  };

  const handleSecondaryColorChange = (color: string) => {
    setSecondaryColor(color);
    setOverrides({
      ...overrides,
      accent: { ...computedTheme.accent, secondary: color }
    });
  };

  const handleReset = () => {
    resetOverrides();
    setPrimaryColor(computedTheme.accent.primary);
    setSecondaryColor(computedTheme.accent.secondary);
    setBgType(computedTheme.background.type);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4 bg-background/80 backdrop-blur-xl border-b border-border/30"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-medium">Settings</h1>
        </div>
      </motion.header>

      {/* Content */}
      <main className="pt-24 pb-12 px-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-8"
        >
          {/* Theme Selector */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-medium">Theme</h2>
            </div>
            
            <div className="p-4 rounded-lg bg-card border border-border/50">
              <Label className="text-sm text-muted-foreground mb-2 block">Select Theme</Label>
              <Select value={themeId} onValueChange={setTheme}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a theme" />
                </SelectTrigger>
                <SelectContent>
                  {themeOptions.map((theme) => (
                    <SelectItem key={theme.id} value={theme.id}>
                      {theme.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </section>

          {/* Visual Controls */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-medium">Visual Controls</h2>
            </div>
            
            <div className="p-4 rounded-lg bg-card border border-border/50 space-y-6">
              {/* Background Style */}
              <div className="space-y-3">
                <Label className="text-sm text-muted-foreground">Background Style</Label>
                <RadioGroup 
                  value={bgType}
                  onValueChange={(val) => handleBgTypeChange(val as 'solid' | 'gradient' | 'layered')}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="solid" id="solid" />
                    <Label htmlFor="solid" className="cursor-pointer">Solid</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="gradient" id="gradient" />
                    <Label htmlFor="gradient" className="cursor-pointer">Gradient</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="layered" id="layered" />
                    <Label htmlFor="layered" className="cursor-pointer">Layered</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Primary Accent Color */}
              <div className="space-y-3">
                <Label className="text-sm text-muted-foreground">Primary Accent Color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => handlePrimaryColorChange(e.target.value)}
                    className="w-12 h-10 rounded border border-border cursor-pointer"
                  />
                  <span className="text-sm font-mono text-muted-foreground">{primaryColor}</span>
                </div>
              </div>

              {/* Secondary Accent Color */}
              <div className="space-y-3">
                <Label className="text-sm text-muted-foreground">Secondary Accent Color</Label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={(e) => handleSecondaryColorChange(e.target.value)}
                    className="w-12 h-10 rounded border border-border cursor-pointer"
                  />
                  <span className="text-sm font-mono text-muted-foreground">{secondaryColor}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Reset Button */}
          <Button 
            variant="outline" 
            onClick={handleReset}
            className="w-full"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset to Theme Defaults
          </Button>
        </motion.div>
      </main>
    </div>
  );
};

export default Settings;
