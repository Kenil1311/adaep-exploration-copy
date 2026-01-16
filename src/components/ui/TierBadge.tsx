import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface TierBadgeProps {
  tier: 'top' | 'high' | 'medium' | 'low';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const tierLabels = {
  top: 'Excellence Leader',
  high: 'High Performer',
  medium: 'Developing',
  low: 'Emerging',
};

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-3 py-1',
  lg: 'text-base px-4 py-1.5',
};

const TierBadge = ({ tier, size = 'md', className }: TierBadgeProps) => {
  return (
    <motion.span
      className={cn(`inline-flex items-center font-medium rounded-full text-white ${sizeClasses[size]} tier-${tier}`, className)}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05 }}
    >
      {tierLabels[tier]}
    </motion.span>
  );
};

export default TierBadge;
