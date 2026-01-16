import { motion } from 'framer-motion';
import { Menu, X, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { perspectives } from '@/data/assessmentData';

interface HeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

const Header = ({ currentView, onViewChange }: HeaderProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-excellence-gold-glow flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="absolute -inset-1 rounded-lg bg-primary/20 blur-lg -z-10" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-foreground">ADEO Excellence</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Government Performance Assessment</p>
            </div>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {perspectives.map((perspective, index) => (
              <motion.button
                key={perspective.id}
                onClick={() => onViewChange(perspective.id)}
                className={`nav-item text-sm font-medium transition-colors ${
                  currentView === perspective.id 
                    ? 'text-primary' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                {perspective.name}
                {currentView === perspective.id && (
                  <motion.div 
                    className="absolute bottom-0 left-2 right-2 h-0.5 bg-primary rounded-full"
                    layoutId="activeNav"
                  />
                )}
              </motion.button>
            ))}
          </nav>

          {/* Mobile Menu Toggle */}
          <button 
            className="lg:hidden p-2 text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <motion.nav 
            className="lg:hidden pt-4 pb-2 border-t border-border/50 mt-3"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <div className="flex flex-col gap-1">
              {perspectives.map((perspective) => (
                <button
                  key={perspective.id}
                  onClick={() => {
                    onViewChange(perspective.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`nav-item text-left text-sm font-medium ${
                    currentView === perspective.id 
                      ? 'text-primary bg-primary/10' 
                      : 'text-muted-foreground'
                  }`}
                >
                  {perspective.name}
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </div>
    </header>
  );
};

export default Header;
