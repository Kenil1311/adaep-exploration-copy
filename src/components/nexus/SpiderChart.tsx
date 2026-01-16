import { useMemo, useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

interface SpiderChartProps {
  data: Record<string, number>;
  comparisonData?: Record<string, number>;
  labels: { id: string; name: string; shortName?: string }[];
  primaryColor?: string;
  secondaryColor?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  animated?: boolean;
  showLegend?: boolean;
}

export default function SpiderChart({
  data,
  comparisonData,
  labels,
  primaryColor = 'hsl(43, 74%, 49%)',
  secondaryColor = 'hsl(173, 80%, 40%)',
  primaryLabel = 'Primary',
  secondaryLabel = 'Comparison',
  animated = true,
  showLegend = true,
}: SpiderChartProps) {
  const [isAnimating, setIsAnimating] = useState(animated);

  const chartData = useMemo(() => 
    labels.map(label => ({
      subject: label.shortName || label.name.split(' ').slice(0, 2).join(' '),
      fullName: label.name,
      primary: data[label.id] || 0,
      comparison: comparisonData?.[label.id] || 0,
    })),
    [data, comparisonData, labels]
  );

  // Animate in on mount
  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setIsAnimating(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [animated]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    
    const item = payload[0].payload;
    
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card px-3 py-2 text-xs"
      >
        <div className="font-medium text-foreground mb-1">{item.fullName}</div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
          <span>{primaryLabel}: {item.primary.toFixed(1)}</span>
        </div>
        {comparisonData && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: secondaryColor }} />
            <span>{secondaryLabel}: {item.comparison.toFixed(1)}</span>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <motion.div
      className="w-full h-full min-h-[280px]"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="75%">
          {/* Grid with custom styling */}
          <PolarGrid 
            stroke="hsl(var(--border))" 
            strokeOpacity={0.3}
            gridType="polygon"
          />
          
          {/* Axis labels */}
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ 
              fill: 'hsl(var(--muted-foreground))', 
              fontSize: 10,
              fontWeight: 500,
            }}
            tickLine={false}
          />
          
          {/* Radius axis */}
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 100]}
            tick={{ 
              fill: 'hsl(var(--muted-foreground))', 
              fontSize: 8 
            }}
            tickCount={5}
            axisLine={false}
          />

          {/* Comparison data (if provided) */}
          {comparisonData && (
            <Radar
              name={secondaryLabel}
              dataKey="comparison"
              stroke={secondaryColor}
              fill={secondaryColor}
              fillOpacity={0.2}
              strokeWidth={2}
              dot={{ fill: secondaryColor, r: 3 }}
              isAnimationActive={isAnimating}
              animationDuration={1500}
              animationEasing="ease-out"
            />
          )}

          {/* Primary data */}
          <Radar
            name={primaryLabel}
            dataKey="primary"
            stroke={primaryColor}
            fill={primaryColor}
            fillOpacity={0.3}
            strokeWidth={2}
            dot={{ fill: primaryColor, r: 4, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
            isAnimationActive={isAnimating}
            animationDuration={1500}
            animationEasing="ease-out"
          />

          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>

      {/* Legend */}
      {showLegend && (
        <motion.div
          className="flex items-center justify-center gap-6 mt-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center gap-2 text-xs">
            <span 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: primaryColor }}
            />
            <span className="text-muted-foreground">{primaryLabel}</span>
          </div>
          {comparisonData && (
            <div className="flex items-center gap-2 text-xs">
              <span 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: secondaryColor }}
              />
              <span className="text-muted-foreground">{secondaryLabel}</span>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
