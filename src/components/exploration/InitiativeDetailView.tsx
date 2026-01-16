import { motion } from 'framer-motion';
import { X, Target, Cpu, Heart, Calendar, DollarSign, TrendingUp, Users, Award, CheckCircle, AlertCircle, Sparkles, ArrowRight } from 'lucide-react';
import { Initiative, awardTypeInfo, getCriteriaForAwardType, getEntityNameById } from '@/data/initiativeData';
import { ScrollArea } from '@/components/ui/scroll-area';

interface InitiativeDetailViewProps {
  initiative: Initiative;
  onClose: () => void;
}

const iconMap = {
  'strategic-impact': Target,
  'digital-ai': Cpu,
  'community-family': Heart,
};

export default function InitiativeDetailView({ initiative, onClose }: InitiativeDetailViewProps) {
  const awardInfo = awardTypeInfo[initiative.awardType];
  const AwardIcon = iconMap[initiative.awardType];
  const criteria = getCriteriaForAwardType(initiative.awardType);

  const leadEntityName = getEntityNameById(initiative.leadEntity);
  const collaboratorNames = initiative.collaboratingEntities.map(id => getEntityNameById(id));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex"
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/90 backdrop-blur-xl"
        onClick={onClose}
      />

      {/* Content Container */}
      <div className="relative z-10 flex w-full h-full">
        {/* Left Panel - Text Content */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -50, opacity: 0 }}
          transition={{ delay: 0.1 }}
          className="w-1/2 h-full border-r border-border/30"
        >
          <ScrollArea className="h-full">
            <div className="p-8 space-y-8">
              {/* Close button - positioned to match Entity detail view */}
              <motion.button
                onClick={onClose}
                className="absolute top-8 right-8 p-3 rounded-full bg-secondary/50 hover:bg-secondary transition-colors z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-5 h-5" />
              </motion.button>

              {/* Header */}
              <div className="pt-8 space-y-4">
                {/* Award Badge */}
                <div 
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium"
                  style={{ 
                    backgroundColor: `${awardInfo.color}20`,
                    color: awardInfo.color,
                  }}
                >
                  <AwardIcon className="w-4 h-4" />
                  {awardInfo.shortName}
                </div>

                {/* Initiative Name */}
                <h1 className="text-3xl font-bold text-foreground leading-tight">
                  {initiative.name}
                </h1>

                {/* Description */}
                <p className="text-muted-foreground leading-relaxed">
                  {initiative.description}
                </p>
              </div>

              {/* Overall Score */}
              <div className="flex items-center gap-6 p-6 rounded-2xl bg-muted/30 border border-border/30">
                <div 
                  className="relative flex items-center justify-center rounded-full"
                  style={{ 
                    width: 80, 
                    height: 80,
                    background: `conic-gradient(${awardInfo.color} ${initiative.overallScore * 3.6}deg, hsl(var(--muted)) 0deg)`,
                  }}
                >
                  <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center">
                    <span className="text-lg font-bold" style={{ color: awardInfo.color }}>
                      {initiative.overallScore.toFixed(0)}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Overall Score</p>
                  <p className="text-2xl font-bold" style={{ color: awardInfo.color }}>
                    {initiative.overallScore.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Impact: {initiative.impactSize}
                  </p>
                </div>
              </div>

              {/* Criteria Scores */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Award className="w-5 h-5" style={{ color: awardInfo.color }} />
                  Evaluation Criteria
                </h2>
                <div className="space-y-4">
                  {criteria.map((criterion) => {
                    const score = initiative.criteriaScores[criterion.id] || 0;
                    const subScores = initiative.subCriteriaScores[criterion.id] || {};

                    return (
                      <div 
                        key={criterion.id}
                        className="p-4 rounded-xl bg-muted/20 border border-border/20 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium text-foreground">{criterion.name}</h3>
                            <p className="text-xs text-muted-foreground">{criterion.description}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xl font-bold" style={{ color: awardInfo.color }}>
                              {score.toFixed(1)}
                            </span>
                            <span className="text-sm text-muted-foreground">/100</span>
                          </div>
                        </div>

                        {/* Sub-criteria */}
                        {criterion.subCriteria.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/20">
                            {criterion.subCriteria.map((sub) => (
                              <div key={sub} className="text-center p-2 rounded-lg bg-background/50">
                                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{sub}</p>
                                <p className="text-sm font-semibold" style={{ color: awardInfo.color }}>
                                  {(subScores[sub] || 0).toFixed(1)}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Score bar */}
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${score}%` }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: awardInfo.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-4">
                {/* Scope */}
                <div className="p-4 rounded-xl bg-muted/20 border border-border/20">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Target className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-wide">Scope</span>
                  </div>
                  <p className="text-sm text-foreground">{initiative.scope}</p>
                </div>

                {/* Timeline */}
                <div className="p-4 rounded-xl bg-muted/20 border border-border/20">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-wide">Timeline</span>
                  </div>
                  <p className="text-sm text-foreground">
                    {new Date(initiative.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    {' → '}
                    {new Date(initiative.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </p>
                </div>

                {/* Budget */}
                <div className="p-4 rounded-xl bg-muted/20 border border-border/20">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <DollarSign className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-wide">Budget</span>
                  </div>
                  <p className="text-sm text-foreground">{initiative.budget}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {initiative.budgetUtilization}% utilized
                  </p>
                </div>

                {/* Impact */}
                <div className="p-4 rounded-xl bg-muted/20 border border-border/20">
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs uppercase tracking-wide">Impact Size</span>
                  </div>
                  <p className="text-sm font-semibold" style={{ color: awardInfo.color }}>
                    {initiative.impactSize}
                  </p>
                </div>
              </div>

              {/* Benefits Realized */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  Benefits Realized
                </h2>
                <ul className="space-y-2">
                  {initiative.benefitsRealized.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ArrowRight className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Future Benefits */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5" style={{ color: awardInfo.color }} />
                  Future Benefits
                </h2>
                <ul className="space-y-2">
                  {initiative.futureBenefits.map((benefit, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: awardInfo.color }} />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Impact Evidence */}
              <div className="p-4 rounded-xl border border-border/30 bg-muted/10">
                <h3 className="text-sm font-semibold text-muted-foreground mb-2">Impact Evidence</h3>
                <p className="text-sm text-foreground">{initiative.impactEvidence}</p>
                <p className="text-xs text-muted-foreground mt-2">Scope: {initiative.impactScope}</p>
              </div>

              {/* Challenges */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  Challenges Addressed
                </h2>
                <div className="flex flex-wrap gap-2">
                  {initiative.challenges.map((challenge, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 rounded-full text-xs bg-amber-500/10 text-amber-500 border border-amber-500/20"
                    >
                      {challenge}
                    </span>
                  ))}
                </div>
              </div>

              {/* Padding for scroll */}
              <div className="h-8" />
            </div>
          </ScrollArea>
        </motion.div>

        {/* Right Panel - Visualization */}
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 50, opacity: 0 }}
          transition={{ delay: 0.2 }}
          className="w-1/2 h-full flex flex-col items-center justify-center p-8"
        >
          {/* Entity Constellation */}
          <div className="relative w-full max-w-lg aspect-square">
            {/* Central Initiative Node */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
            >
              <div 
                className="w-32 h-32 rounded-2xl rotate-45 flex items-center justify-center shadow-2xl"
                style={{ 
                  background: `linear-gradient(135deg, ${awardInfo.color}, ${awardInfo.color}80)`,
                  boxShadow: `0 0 60px ${awardInfo.color}40`,
                }}
              >
                <div className="-rotate-45 text-center text-white">
                  <p className="text-2xl font-bold">{initiative.overallScore.toFixed(0)}</p>
                  <p className="text-xs opacity-80">Score</p>
                </div>
              </div>
            </motion.div>

            {/* Lead Entity */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute top-8 left-1/2 -translate-x-1/2"
            >
              <div className="flex flex-col items-center gap-2">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center border-2"
                  style={{ 
                    backgroundColor: `${awardInfo.color}20`,
                    borderColor: awardInfo.color,
                  }}
                >
                  <Users className="w-6 h-6" style={{ color: awardInfo.color }} />
                </div>
                <div className="text-center max-w-40">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Lead Entity</p>
                  <p className="text-xs font-medium text-foreground break-words leading-tight">{leadEntityName}</p>
                </div>
              </div>
              {/* Connection line */}
              <div 
                className="absolute top-16 left-1/2 w-0.5 h-24 -translate-x-1/2"
                style={{ backgroundColor: `${awardInfo.color}40` }}
              />
            </motion.div>

            {/* Collaborating Entities - arranged in a circle with more spacing */}
            {collaboratorNames.map((name, index) => {
              const totalCollaborators = collaboratorNames.length;
              // Spread entities across a wider arc with more spacing
              const angleSpread = Math.min(180, totalCollaborators * 35); // Wider spread for fewer entities
              const startAngle = 180 + (180 - angleSpread) / 2;
              const angle = (startAngle + (index / Math.max(totalCollaborators - 1, 1)) * angleSpread) * (Math.PI / 180);
              const radius = 180; // Increased from 140 for more spacing
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius + 30;

              return (
                <motion.div
                  key={index}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="absolute"
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="flex flex-col items-center gap-2 max-w-28">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center border flex-shrink-0"
                      style={{ 
                        backgroundColor: `${awardInfo.color}10`,
                        borderColor: `${awardInfo.color}50`,
                      }}
                    >
                      <Users className="w-4 h-4" style={{ color: awardInfo.color }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center break-words leading-tight">{name}</p>
                  </div>
                </motion.div>
              );
            })}

            {/* Key Achievements */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="absolute bottom-0 left-0 right-0"
            >
              <div className="text-center space-y-2">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Key Achievements</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {initiative.keyAchievements.map((achievement, index) => (
                    <span 
                      key={index}
                      className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{ 
                        backgroundColor: `${awardInfo.color}15`,
                        color: awardInfo.color,
                      }}
                    >
                      {achievement}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Collaborators Summary */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-8 text-center"
          >
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{collaboratorNames.length + 1}</span> entities collaborating
            </p>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
