import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Award, Target, Users, BarChart3, Layers, AlertTriangle, Zap } from 'lucide-react';
import { Entity, Criterion, Pillar, entities, criteria, pillars, tierDescriptions, getTopPerformersForCriterion, getBottomPerformersForCriterion, getCriteriaByPillar } from '@/data/assessmentData';
import { MaturityLevel, maturityDescriptions, maturityColors, getEntityMaturityLevel } from './ExplorationScene';

interface ImmersiveDetailViewProps {
  entity?: Entity | null;
  criterion?: Criterion | null;
  pillar?: Pillar | null;
  maturityLevel?: MaturityLevel | null;
  onClose: () => void;
}

// Floating particles for parallax effect
function FloatingParticles() {
  const particles = useMemo(() => 
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 2 + Math.random() * 4,
      duration: 10 + Math.random() * 20,
      delay: Math.random() * 5,
    })), []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-primary/30"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            top: `${p.y}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 15, 0],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// Entity Detail View
function EntityDetail({ entity, onClose }: { entity: Entity; onClose: () => void }) {
  const tierColors = {
    top: '#22c55e',
    high: '#14b8a6',
    medium: '#eab308',
    low: '#f97316',
  };

  const tierColor = tierColors[entity.tier];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex"
    >
      {/* Left side - Text content */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full bg-background/95 backdrop-blur-xl p-12 flex flex-col relative overflow-hidden"
      >
        <FloatingParticles />
        
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={onClose}
          className="absolute top-8 right-8 p-3 rounded-full bg-secondary/50 hover:bg-secondary transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </motion.button>

        {/* Fixed header section */}
        <div className="relative z-10 max-w-lg flex-shrink-0 pt-8">
          {/* Tier badge */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ backgroundColor: `${tierColor}20`, border: `1px solid ${tierColor}50` }}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tierColor }} />
            <span className="text-sm font-medium" style={{ color: tierColor }}>
              {tierDescriptions[entity.tier].title}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-4xl font-bold text-foreground mb-4 leading-tight"
          >
            {entity.name}
          </motion.h1>

          {/* Sector */}
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground mb-4"
          >
            {entity.sector}
          </motion.p>
        </div>

        {/* Scrollable content section */}
        <div className="relative z-10 max-w-lg flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          {/* Score */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mb-8"
          >
            <p className="text-sm text-muted-foreground mb-2">Overall Score</p>
            <div className="flex items-baseline gap-3">
              <span className="text-6xl font-bold" style={{ color: tierColor }}>
                {entity.overallScore.toFixed(1)}
              </span>
              <span className="text-xl text-muted-foreground">/ 100</span>
            </div>
          </motion.div>

          {/* SWOT & Insights */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="space-y-5 pb-8"
          >
            {/* Executive Summary */}
            {entity.executiveSummary && (
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <p className="text-sm font-semibold text-foreground mb-2">Executive Summary</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {entity.executiveSummary}
                </p>
              </div>
            )}

            {/* Key Strength */}
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Key Strength</p>
                <p className="text-sm text-muted-foreground">{entity.strengths[0]}</p>
              </div>
            </div>

            {/* Emerging Trends */}
            {entity.emergingTrends && entity.emergingTrends.length > 0 && (
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">Emerging Trends</p>
                  <ul className="text-sm text-muted-foreground space-y-1 mt-1">
                    {entity.emergingTrends.map((trend, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-400 mt-0.5">•</span>
                        <span>{trend}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Opportunity (indented) */}
            <div className="flex items-start gap-3 ml-6">
              <Target className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Opportunity</p>
                <ul className="text-sm text-muted-foreground space-y-1 mt-1">
                  {entity.opportunities.map((opp, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{opp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Threats (indented) */}
            <div className="flex items-start gap-3 ml-6">
              <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Threats</p>
                <ul className="text-sm text-muted-foreground space-y-1 mt-1">
                  {entity.threats.map((threat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-orange-500 mt-0.5">•</span>
                      <span>{threat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Right side - Visual */}
      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full relative flex items-center justify-center overflow-hidden"
        style={{ 
          background: `radial-gradient(circle at center, ${tierColor}15 0%, transparent 70%), linear-gradient(135deg, #0a1628 0%, #050a15 100%)` 
        }}
      >
        <FloatingParticles />
        
        {/* Large entity sphere visualization */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6, type: "spring" }}
          className="relative"
        >
          {/* Outer glow rings */}
          {[1, 2, 3].map((ring) => (
            <motion.div
              key={ring}
              className="absolute rounded-full border"
              style={{
                width: 200 + ring * 60,
                height: 200 + ring * 60,
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                borderColor: `${tierColor}${30 - ring * 8}`,
              }}
              animate={{ 
                rotate: ring % 2 === 0 ? 360 : -360,
                scale: [1, 1.05, 1],
              }}
              transition={{ 
                rotate: { duration: 20 + ring * 5, repeat: Infinity, ease: "linear" },
                scale: { duration: 3, repeat: Infinity, ease: "easeInOut" }
              }}
            />
          ))}
          
          {/* Main sphere */}
          <motion.div
            className="w-48 h-48 rounded-full flex items-center justify-center relative"
            style={{ 
              background: `radial-gradient(circle at 30% 30%, ${tierColor}, ${tierColor}80)`,
              boxShadow: `0 0 60px ${tierColor}40, inset 0 0 60px ${tierColor}20`
            }}
            animate={{ 
              y: [0, -10, 0],
            }}
            transition={{ 
              duration: 4, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
          >
            <span className="text-5xl font-bold text-white/90">
              {entity.overallScore.toFixed(0)}
            </span>
          </motion.div>
        </motion.div>

        {/* Pillar scores floating around */}
        {Object.entries(entity.pillarScores).map(([pillarId, score], i) => {
          const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
          const radius = 180;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const pillar = pillars.find(p => p.id === pillarId);
          
          return (
            <motion.div
              key={pillarId}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="absolute p-3 rounded-xl bg-background/80 backdrop-blur-sm border border-border"
              style={{
                left: `calc(50% + ${x}px)`,
                top: `calc(50% + ${y}px)`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <p className="text-xs text-muted-foreground mb-1">{pillar?.name}</p>
              <p className="text-lg font-bold" style={{ color: pillar?.color }}>{score.toFixed(1)}</p>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

// Criterion Detail View with Charts
function CriterionDetail({ criterion, onClose }: { criterion: Criterion; onClose: () => void }) {
  const [chartIndex, setChartIndex] = useState(0);
  
  const topPerformers = useMemo(() => getTopPerformersForCriterion(criterion.id, 5), [criterion.id]);
  const bottomPerformers = useMemo(() => getBottomPerformersForCriterion(criterion.id, 5), [criterion.id]);
  
  const avgScore = useMemo(() => {
    const scores = entities.map(e => e.criteriaScores[criterion.id] || 0);
    return scores.reduce((a, b) => a + b, 0) / scores.length;
  }, [criterion.id]);

  const distribution = useMemo(() => {
    const ranges = [
      { label: '85+', min: 85, max: 100, color: '#22c55e' },
      { label: '70-84', min: 70, max: 84, color: '#14b8a6' },
      { label: '55-69', min: 55, max: 69, color: '#eab308' },
      { label: '<55', min: 0, max: 54, color: '#f97316' },
    ];
    return ranges.map(range => ({
      ...range,
      count: entities.filter(e => {
        const score = e.criteriaScores[criterion.id] || 0;
        return score >= range.min && score <= range.max;
      }).length,
    }));
  }, [criterion.id]);

  const charts = [
    { id: 'distribution', title: 'Score Distribution' },
    { id: 'top', title: 'Top Performers' },
    { id: 'bottom', title: 'Needs Improvement' },
  ];

  const pillar = pillars.find(p => p.id === criterion.pillarId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex"
    >
      {/* Left side - Text content */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full bg-background/95 backdrop-blur-xl p-12 flex flex-col justify-center relative overflow-hidden"
      >
        <FloatingParticles />
        
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={onClose}
          className="absolute top-8 right-8 p-3 rounded-full bg-secondary/50 hover:bg-secondary transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </motion.button>

        <div className="relative z-10 max-w-lg">
          {/* Pillar badge */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ backgroundColor: `${pillar?.color}20`, border: `1px solid ${pillar?.color}50` }}
          >
            <Layers className="w-4 h-4" style={{ color: pillar?.color }} />
            <span className="text-sm font-medium" style={{ color: pillar?.color }}>
              {pillar?.name}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-4xl font-bold text-foreground mb-4 leading-tight"
          >
            {criterion.name}
          </motion.h1>

          {/* Description */}
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground mb-8 text-lg"
          >
            {criterion.description}
          </motion.p>

          {/* Average Score */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mb-8"
          >
            <p className="text-sm text-muted-foreground mb-2">Average Score Across Entities</p>
            <div className="flex items-baseline gap-3">
              <span className="text-6xl font-bold text-primary">
                {avgScore.toFixed(1)}
              </span>
              <span className="text-xl text-muted-foreground">/ 100</span>
            </div>
          </motion.div>

          {/* Quick stats */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span className="text-sm text-muted-foreground">Highest</span>
              </div>
              <p className="text-2xl font-bold text-green-500">
                {Math.max(...entities.map(e => e.criteriaScores[criterion.id] || 0)).toFixed(1)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-secondary/30 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-4 h-4 text-orange-500" />
                <span className="text-sm text-muted-foreground">Lowest</span>
              </div>
              <p className="text-2xl font-bold text-orange-500">
                {Math.min(...entities.map(e => e.criteriaScores[criterion.id] || 0)).toFixed(1)}
              </p>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Right side - Charts */}
      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full relative flex flex-col items-center justify-center overflow-hidden p-8"
        style={{ 
          background: `radial-gradient(circle at center, ${pillar?.color}10 0%, transparent 70%), linear-gradient(135deg, #0a1628 0%, #050a15 100%)` 
        }}
      >
        <FloatingParticles />
        
        {/* Chart navigation */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-10">
          <button
            onClick={() => setChartIndex((prev) => (prev - 1 + charts.length) % charts.length)}
            className="p-2 rounded-full bg-secondary/50 hover:bg-secondary transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium min-w-[150px] text-center">
            {charts[chartIndex].title}
          </span>
          <button
            onClick={() => setChartIndex((prev) => (prev + 1) % charts.length)}
            className="p-2 rounded-full bg-secondary/50 hover:bg-secondary transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Chart indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {charts.map((_, i) => (
            <button
              key={i}
              onClick={() => setChartIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${i === chartIndex ? 'bg-primary' : 'bg-secondary'}`}
            />
          ))}
        </div>

        {/* Charts */}
        <AnimatePresence mode="wait">
          {chartIndex === 0 && (
            <motion.div
              key="distribution"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-md"
            >
              <div className="space-y-4">
                {distribution.map((range, i) => (
                  <motion.div
                    key={range.label}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 * i }}
                    className="flex items-center gap-4"
                  >
                    <span className="text-sm w-16 text-muted-foreground">{range.label}</span>
                    <div className="flex-1 h-10 bg-secondary/30 rounded-lg overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(range.count / entities.length) * 100}%` }}
                        transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
                        className="h-full rounded-lg flex items-center justify-end pr-3"
                        style={{ backgroundColor: range.color }}
                      >
                        <span className="text-sm font-bold text-white">{range.count}</span>
                      </motion.div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {chartIndex === 1 && (
            <motion.div
              key="top"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-md space-y-3"
            >
              {topPerformers.map((entity, i) => (
                <motion.div
                  key={entity.id}
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 * i }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 border border-border"
                >
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-green-500">#{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{entity.name}</p>
                  </div>
                  <span className="text-lg font-bold text-green-500">
                    {entity.criteriaScores[criterion.id]?.toFixed(1)}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          )}

          {chartIndex === 2 && (
            <motion.div
              key="bottom"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-md space-y-3"
            >
              {bottomPerformers.map((entity, i) => (
                <motion.div
                  key={entity.id}
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 * i }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 border border-border"
                >
                  <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-orange-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{entity.name}</p>
                  </div>
                  <span className="text-lg font-bold text-orange-500">
                    {entity.criteriaScores[criterion.id]?.toFixed(1)}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// Pillar Detail View - shows entities in a pillar
function PillarDetail({ pillar, onClose }: { pillar: Pillar; onClose: () => void }) {
  // Filter entities by their "best" pillar (same logic as getEntityPosition)
  const pillarEntities = useMemo(() => {
    return entities.filter(entity => {
      const pillarScores = pillars.map(p => {
        const pillarCriteria = criteria.filter(c => c.pillarId === p.id);
        const avgScore = pillarCriteria.reduce((sum, crit) => 
          sum + (entity.criteriaScores[crit.id] || 0), 0) / pillarCriteria.length;
        return { pillar: p, avgScore };
      });
      const bestPillar = pillarScores.reduce((a, b) => a.avgScore > b.avgScore ? a : b).pillar;
      return bestPillar.id === pillar.id;
    }).sort((a, b) => b.overallScore - a.overallScore);
  }, [pillar.id]);

  const tierColors: Record<string, string> = {
    top: '#22c55e',
    high: '#14b8a6',
    medium: '#eab308',
    low: '#f97316',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex"
    >
      {/* Left side - Pillar info */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full bg-background/95 backdrop-blur-xl p-12 flex flex-col justify-center relative overflow-hidden"
      >
        <FloatingParticles />
        
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={onClose}
          className="absolute top-8 right-8 p-3 rounded-full bg-secondary/50 hover:bg-secondary transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </motion.button>

        <div className="relative z-10 max-w-lg">
          {/* Pillar badge */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ backgroundColor: `${pillar.color}20`, border: `1px solid ${pillar.color}50` }}
          >
            <Layers className="w-4 h-4" style={{ color: pillar.color }} />
            <span className="text-sm font-medium" style={{ color: pillar.color }}>
              Pillar
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-4xl font-bold text-foreground mb-4 leading-tight"
          >
            {pillar.name}
          </motion.h1>

          {/* Description */}
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground mb-8 text-lg"
          >
            {pillar.description}
          </motion.p>

          {/* Entity count */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mb-8"
          >
            <p className="text-sm text-muted-foreground mb-2">Entities in this Pillar</p>
            <div className="flex items-baseline gap-3">
              <span className="text-6xl font-bold" style={{ color: pillar.color }}>
                {pillarEntities.length}
              </span>
              <span className="text-xl text-muted-foreground">/ {entities.length} total</span>
            </div>
          </motion.div>

          {/* Criteria count */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="p-4 rounded-xl bg-secondary/30 border border-border"
          >
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4" style={{ color: pillar.color }} />
              <span className="text-sm text-muted-foreground">Criteria in this Pillar</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: pillar.color }}>
              {criteria.filter(c => c.pillarId === pillar.id).length}
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Right side - Entity list */}
      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full relative flex flex-col overflow-hidden p-8"
        style={{ 
          background: `radial-gradient(circle at center, ${pillar.color}15 0%, transparent 70%), linear-gradient(135deg, #0a1628 0%, #050a15 100%)` 
        }}
      >
        <FloatingParticles />
        
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl font-semibold text-foreground mb-6 flex items-center gap-3"
        >
          <Users className="w-5 h-5" style={{ color: pillar.color }} />
          Entities ranked by score
        </motion.h2>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3">
          {pillarEntities.map((entity, idx) => (
            <motion.div
              key={entity.id}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 + idx * 0.03 }}
              className="p-4 rounded-xl bg-background/60 backdrop-blur-sm border border-border hover:bg-background/80 transition-colors"
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="w-8 h-8 rounded-full bg-secondary/50 flex items-center justify-center text-sm font-medium text-muted-foreground">
                  {idx + 1}
                </div>
                
                {/* Tier indicator */}
                <div 
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: tierColors[entity.tier] }}
                />
                
                {/* Entity info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{entity.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{entity.sector}</p>
                </div>
                
                {/* Score */}
                <div className="text-right">
                  <p className="text-lg font-bold" style={{ color: tierColors[entity.tier] }}>
                    {entity.overallScore.toFixed(1)}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Maturity Level Detail View
function MaturityLevelDetail({ level, onClose }: { level: MaturityLevel; onClose: () => void }) {
  const levelInfo = maturityDescriptions[level];
  const levelColor = maturityColors[level];
  const levelEntities = useMemo(() => 
    entities
      .filter(e => getEntityMaturityLevel(e) === level)
      .sort((a, b) => b.overallScore - a.overallScore),
    [level]
  );
  
  const avgScore = levelEntities.length > 0 
    ? levelEntities.reduce((sum, e) => sum + e.overallScore, 0) / levelEntities.length 
    : 0;

  const tierColors = {
    top: '#22c55e',
    high: '#14b8a6',
    medium: '#eab308',
    low: '#f97316',
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex"
    >
      {/* Left side - Text content */}
      <motion.div 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full bg-background/95 backdrop-blur-xl p-12 flex flex-col relative overflow-hidden"
      >
        <FloatingParticles />
        
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={onClose}
          className="absolute top-8 right-8 p-3 rounded-full bg-secondary/50 hover:bg-secondary transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </motion.button>

        {/* Fixed header section */}
        <div className="relative z-10 max-w-lg flex-shrink-0 pt-8">
          {/* Level badge */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
            style={{ backgroundColor: `${levelColor}20`, border: `1px solid ${levelColor}50` }}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: levelColor }} />
            <span className="text-sm font-medium" style={{ color: levelColor }}>
              Excellence Maturity Continuum
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1 
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-4xl font-bold text-foreground mb-4 leading-tight"
          >
            {levelInfo.title}
          </motion.h1>

          {/* Score Range */}
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-muted-foreground mb-4"
          >
            Score Range: {levelInfo.range}
          </motion.p>
        </div>

        {/* Scrollable content section */}
        <div className="relative z-10 max-w-lg flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          {/* Average Score */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mb-6"
          >
            <p className="text-sm text-muted-foreground mb-2">Average Score</p>
            <div className="flex items-baseline gap-3">
              <span className="text-5xl font-bold" style={{ color: levelColor }}>
                {avgScore.toFixed(1)}
              </span>
              <span className="text-xl text-muted-foreground">/ 100</span>
            </div>
          </motion.div>

          {/* Description */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="p-4 rounded-xl bg-primary/10 border border-primary/20 mb-6"
          >
            <p className="text-sm font-semibold text-foreground mb-2">Description</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {levelInfo.description}
            </p>
          </motion.div>

          {/* Entity count */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="flex items-center gap-3 mb-6"
          >
            <Users className="w-5 h-5" style={{ color: levelColor }} />
            <span className="text-muted-foreground">{levelEntities.length} entities at this level</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Right side - Entity list */}
      <motion.div 
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-1/2 h-full relative flex flex-col p-12 overflow-hidden"
        style={{ 
          background: `radial-gradient(circle at center, ${levelColor}15 0%, transparent 70%), linear-gradient(135deg, #0a1628 0%, #050a15 100%)` 
        }}
      >
        <FloatingParticles />
        
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-xl font-semibold text-foreground mb-6 flex items-center gap-3"
        >
          <Users className="w-5 h-5" style={{ color: levelColor }} />
          Entities ranked by score
        </motion.h2>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3">
          {levelEntities.map((entity, idx) => (
            <motion.div
              key={entity.id}
              initial={{ x: 50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 + idx * 0.03 }}
              className="p-4 rounded-xl bg-background/60 backdrop-blur-sm border border-border hover:bg-background/80 transition-colors"
            >
              <div className="flex items-center gap-4">
                {/* Rank */}
                <div className="w-8 h-8 rounded-full bg-secondary/50 flex items-center justify-center text-sm font-medium text-muted-foreground">
                  {idx + 1}
                </div>
                
                {/* Tier indicator */}
                <div 
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: tierColors[entity.tier] }}
                />
                
                {/* Entity info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate">{entity.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{entity.sector}</p>
                </div>
                
                {/* Score */}
                <div className="text-right">
                  <p className="text-lg font-bold" style={{ color: tierColors[entity.tier] }}>
                    {entity.overallScore.toFixed(1)}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Main export
export default function ImmersiveDetailView({ entity, criterion, pillar, maturityLevel, onClose }: ImmersiveDetailViewProps) {
  if (!entity && !criterion && !pillar && !maturityLevel) return null;

  return (
    <AnimatePresence>
      {entity && <EntityDetail entity={entity} onClose={onClose} />}
      {criterion && <CriterionDetail criterion={criterion} onClose={onClose} />}
      {pillar && <PillarDetail pillar={pillar} onClose={onClose} />}
      {maturityLevel && <MaturityLevelDetail level={maturityLevel} onClose={onClose} />}
    </AnimatePresence>
  );
}
