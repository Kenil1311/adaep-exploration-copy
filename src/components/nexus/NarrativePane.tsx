import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb, ChevronRight } from 'lucide-react';

interface NarrativePaneProps {
  title: string;
  content: string;
  edges?: string[];
  improvements?: string[];
  isTyping?: boolean;
  typingSpeed?: number;
  onTypingComplete?: () => void;
}

// Typewriter effect hook
function useTypewriter(
  text: string, 
  speed: number = 30, 
  enabled: boolean = true,
  onComplete?: () => void
) {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setDisplayedText(text);
      setIsComplete(true);
      onComplete?.();
      return;
    }

    setDisplayedText('');
    setIsComplete(false);
    
    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsComplete(true);
        clearInterval(interval);
        onComplete?.();
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed, enabled, onComplete]);

  return { displayedText, isComplete };
}

// Animated bullet point item
function BulletItem({ 
  text, 
  icon: Icon, 
  color, 
  delay 
}: { 
  text: string; 
  icon: React.ElementType; 
  color: string;
  delay: number;
}) {
  return (
    <motion.li
      className="flex items-start gap-2 text-sm text-foreground/90"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      <span className={`mt-1 flex-shrink-0 ${color}`}>
        <Icon className="w-4 h-4" />
      </span>
      <span>{text}</span>
    </motion.li>
  );
}

// Section with animated reveal
function Section({ 
  title, 
  items, 
  icon: Icon, 
  color,
  iconBg,
  delay = 0,
}: { 
  title: string;
  items: string[];
  icon: React.ElementType;
  color: string;
  iconBg: string;
  delay?: number;
}) {
  if (items.length === 0) return null;

  return (
    <motion.div
      className="space-y-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <div className="flex items-center gap-2 mb-3">
        <span className={`p-1.5 rounded-md ${iconBg}`}>
          <Icon className={`w-4 h-4 ${color}`} />
        </span>
        <span className={`text-sm font-semibold uppercase tracking-wider ${color}`}>
          {title}
        </span>
      </div>
      <ul className="space-y-2 pl-1">
        {items.map((item, i) => (
          <BulletItem
            key={i}
            text={item}
            icon={ChevronRight}
            color={color}
            delay={delay + 0.1 + i * 0.1}
          />
        ))}
      </ul>
    </motion.div>
  );
}

export default function NarrativePane({
  title,
  content,
  edges = [],
  improvements = [],
  isTyping = true,
  typingSpeed = 20,
  onTypingComplete,
}: NarrativePaneProps) {
  const [sectionsComplete, setSectionsComplete] = useState(false);
  
  const handleContentComplete = useCallback(() => {
    // Add a small delay before showing sections
    setTimeout(() => {
      setSectionsComplete(true);
    }, 200);
  }, []);

  const { displayedText, isComplete } = useTypewriter(
    content, 
    typingSpeed, 
    isTyping,
    handleContentComplete
  );

  // Notify parent when ALL content including sections is complete
  useEffect(() => {
    if (sectionsComplete && onTypingComplete) {
      // Wait for sections to animate in
      const totalSectionItems = edges.length + improvements.length;
      const sectionAnimationTime = totalSectionItems * 100 + 500; // 100ms per item + base delay
      
      setTimeout(() => {
        onTypingComplete();
      }, sectionAnimationTime);
    }
  }, [sectionsComplete, onTypingComplete, edges.length, improvements.length]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <motion.h3
        className="text-lg font-semibold text-gradient-gold"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {title}
      </motion.h3>

      {/* Main narrative content with typewriter effect */}
      <motion.div
        className="relative"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <p className="text-sm text-foreground/80 leading-relaxed">
          {displayedText}
          {!isComplete && (
            <motion.span
              className="inline-block w-2 h-4 ml-1 bg-primary"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            />
          )}
        </p>
      </motion.div>

      {/* Edges (Strengths) Section - Only show after typing completes */}
      <AnimatePresence>
        {isComplete && edges.length > 0 && (
          <Section
            title="Edges"
            items={edges}
            icon={TrendingUp}
            color="text-green-400"
            iconBg="bg-green-500/10"
            delay={0.3}
          />
        )}
      </AnimatePresence>

      {/* Improvement Areas Section */}
      <AnimatePresence>
        {isComplete && improvements.length > 0 && (
          <Section
            title="Improvement Areas"
            items={improvements}
            icon={AlertTriangle}
            color="text-amber-400"
            iconBg="bg-amber-500/10"
            delay={0.5}
          />
        )}
      </AnimatePresence>

      {/* Decorative scan line */}
      <motion.div
        className="h-px w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      />
    </div>
  );
}
