import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Send, Navigation, Maximize2, MessageSquare } from 'lucide-react';
import { juryQuestions, entities, criteria, pillars, getEntityById, getCriterionById } from '@/data/assessmentData';

interface NavigationIntent {
  type: 'entity' | 'criterion' | 'pillar' | 'tier' | 'overview' | 'analysis';
  target?: string;
  position?: [number, number, number];
  lookAt?: [number, number, number];
}

interface VoiceAIProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (intent: NavigationIntent) => void;
}

interface Message {
  id: string;
  type: 'user' | 'ai' | 'navigation';
  content: string;
  intent?: NavigationIntent;
}

type DisplayMode = 'full' | 'minimized';
type InputMode = 'voice' | 'text';

// Parse query to extract navigation intent
function parseQuery(query: string): NavigationIntent | null {
  const q = query.toLowerCase();

  // Check for entity mentions
  for (const entity of entities) {
    if (q.includes(entity.name.toLowerCase()) || 
        q.includes(entity.name.split(' ').slice(-1)[0].toLowerCase())) {
      return {
        type: 'entity',
        target: entity.id,
        position: [0, 5, 15],
        lookAt: [0, 0, 0],
      };
    }
  }

  // Check for criterion mentions
  for (const criterion of criteria) {
    const criterionWords = criterion.name.toLowerCase().split(' ');
    if (criterionWords.some(word => word.length > 4 && q.includes(word))) {
      return {
        type: 'criterion',
        target: criterion.id,
        position: [0, 10, 30],
        lookAt: [0, 0, 5],
      };
    }
  }

  // Check for pillar mentions
  for (const pillar of pillars) {
    if (q.includes(pillar.name.toLowerCase())) {
      const positions: Record<string, [number, number, number]> = {
        drivers: [-20, 15, 25],
        accelerators: [0, 15, 35],
        outcomes: [20, 15, 25],
      };
      return {
        type: 'pillar',
        target: pillar.id,
        position: positions[pillar.id] || [0, 15, 35],
        lookAt: [0, 0, 5],
      };
    }
  }

  // Check for tier mentions
  const tiers = ['top', 'high', 'medium', 'low'];
  for (const tier of tiers) {
    if (q.includes(tier) && (q.includes('performer') || q.includes('tier') || q.includes('entities'))) {
      const positions: Record<string, [number, number, number]> = {
        top: [0, 20, 30],
        high: [25, 10, 25],
        medium: [-25, 10, 25],
        low: [0, 0, 30],
      };
      return {
        type: 'tier',
        target: tier,
        position: positions[tier],
        lookAt: [0, 0, 0],
      };
    }
  }

  // Check for overview/general queries
  if (q.includes('overview') || q.includes('all') || q.includes('summary')) {
    return {
      type: 'overview',
      position: [0, 20, 50],
      lookAt: [0, 0, 0],
    };
  }

  return null;
}

// Generate AI response
function generateResponse(query: string, intent: NavigationIntent | null): string {
  if (intent) {
    switch (intent.type) {
      case 'entity':
        const entity = getEntityById(intent.target!);
        if (entity) {
          return `Navigating to ${entity.name}. This entity is rated as a ${entity.tier} performer with an overall score of ${entity.overallScore.toFixed(1)}. Key strengths include ${entity.strengths[0].toLowerCase()}.`;
        }
        break;
      case 'criterion':
        const criterion = getCriterionById(intent.target!);
        if (criterion) {
          const avgScore = entities.reduce((sum, e) => sum + (e.criteriaScores[criterion.id] || 0), 0) / entities.length;
          return `Focusing on ${criterion.name}. The average score across all entities is ${avgScore.toFixed(1)}. This criterion falls under the ${criterion.pillarId} pillar.`;
        }
        break;
      case 'pillar':
        const pillar = pillars.find(p => p.id === intent.target);
        if (pillar) {
          return `Navigating to the ${pillar.name} pillar. ${pillar.description}`;
        }
        break;
      case 'tier':
        const tierEntities = entities.filter(e => e.tier === intent.target);
        return `Showing ${intent.target} performers. There are ${tierEntities.length} entities in this tier.`;
      case 'overview':
        return `Returning to the overview. You can see all ${entities.length} entities across ${criteria.length} criteria organized into ${pillars.length} pillars.`;
    }
  }

  // Default response
  const avgScore = entities.reduce((sum, e) => sum + e.overallScore, 0) / entities.length;
  return `I understand you're asking about "${query}". The assessment covers ${entities.length} entities with an average score of ${avgScore.toFixed(1)}. Try asking about specific entities, criteria, or performance tiers for navigation.`;
}

// Voice wave visualization component
function VoiceWaves({ isActive, intensity = 1, compact = false }: { isActive: boolean; intensity?: number; compact?: boolean }) {
  const bars = compact ? 12 : 20;
  const height = compact ? 8 : 16;
  
  return (
    <div className={`flex items-center justify-center gap-1 ${compact ? 'h-8' : 'h-16'}`}>
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full bg-gradient-to-t from-primary/60 to-primary"
          animate={isActive ? {
            height: [4, height + Math.sin(i * 0.5) * height * intensity, 4],
            opacity: [0.4, 1, 0.4],
          } : {
            height: 4,
            opacity: 0.2,
          }}
          transition={{
            duration: 0.4 + Math.random() * 0.3,
            repeat: isActive ? Infinity : 0,
            ease: "easeInOut",
            delay: i * 0.03,
          }}
        />
      ))}
    </div>
  );
}

// Circular pulse rings around the main button
function PulseRings({ isActive }: { isActive: boolean }) {
  if (!isActive) return null;
  
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-full border-2 border-primary/30"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ 
            scale: [1, 2.5, 3],
            opacity: [0.6, 0.2, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.6,
            ease: "easeOut",
          }}
        />
      ))}
    </>
  );
}

export default function VoiceAI({ isOpen, onClose, onNavigate }: VoiceAIProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hello! I'm your AI navigator. Ask me about any entity, criterion, or pillar, and I'll take you there.",
    }
  ]);
  const [input, setInput] = useState('');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('full');
  const [inputMode, setInputMode] = useState<InputMode>('voice');
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-minimize after receiving a response
  useEffect(() => {
    if (messages.length > 1 && messages[messages.length - 1].type !== 'user') {
      const timer = setTimeout(() => {
        setDisplayMode('minimized');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [messages]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const current = event.resultIndex;
        const result = event.results[current];
        setTranscript(result[0].transcript);

        if (result.isFinal) {
          handleQuery(result[0].transcript);
          setTranscript('');
          setIsListening(false);
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
    }
  }, []);

  const handleQuery = useCallback((query: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: query,
    };

    const intent = parseQuery(query);
    const response = generateResponse(query, intent);

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: intent ? 'navigation' : 'ai',
      content: response,
      intent: intent || undefined,
    };

    setMessages(prev => [...prev, userMessage, aiMessage]);

    // Trigger navigation after a short delay
    if (intent) {
      setTimeout(() => {
        onNavigate(intent);
      }, 500);
    }
  }, [onNavigate]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    setInputMode('voice');

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setInputMode('text');
    handleQuery(input);
    setInput('');
  };

  const handleQuestionClick = (question: string) => {
    setInputMode('text');
    handleQuery(question);
  };

  const handleExpand = () => {
    setDisplayMode('full');
  };

  if (!isOpen) return null;

  // Minimized chat window in bottom-left
  if (displayMode === 'minimized') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -100 }}
        className="fixed bottom-8 left-28 z-[150] w-80"
      >
        <div className="bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl overflow-hidden">
          {/* Header with controls */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-border/30">
            <span className="text-sm font-medium text-primary">AI Navigator</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExpand}
                className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                title="Expand"
              >
                <Maximize2 className="w-4 h-4 text-muted-foreground" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Content based on input mode */}
          <div className="p-3">
            {inputMode === 'voice' ? (
              // Voice mode: Big mic, small text icon
              <div className="flex items-center justify-between">
                <motion.button
                  onClick={toggleListening}
                  className={`
                    w-14 h-14 rounded-full flex items-center justify-center
                    transition-all duration-300
                    ${isListening 
                      ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-red-500/40' 
                      : 'bg-gradient-to-br from-primary/80 to-primary shadow-primary/40'
                    }
                  `}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isListening ? (
                    <MicOff className="w-6 h-6 text-white" />
                  ) : (
                    <Mic className="w-6 h-6 text-white" />
                  )}
                </motion.button>
                
                <VoiceWaves isActive={isListening} compact />
                
                <button
                  onClick={() => setInputMode('text')}
                  className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-colors"
                  title="Switch to text input"
                >
                  <MessageSquare className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
            ) : (
              // Text mode: Chat bar, small mic icon
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your question..."
                  className="flex-1 bg-secondary/30 border border-border/50 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`p-2 rounded-full transition-colors ${
                    isListening ? 'bg-red-500 text-white' : 'bg-secondary/50 hover:bg-secondary/80'
                  }`}
                  title="Voice input"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="p-2 rounded-full bg-primary text-primary-foreground disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Last message preview */}
            {messages.length > 1 && (
              <div className="mt-3 pt-3 border-t border-border/30">
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {messages[messages.length - 1].content}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // Full-screen centered mode
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-center justify-center"
      >
        {/* Blurred backdrop overlay */}
        <motion.div
          initial={{ backdropFilter: 'blur(0px)' }}
          animate={{ backdropFilter: 'blur(20px)' }}
          exit={{ backdropFilter: 'blur(0px)' }}
          className="absolute inset-0 bg-background/60"
          onClick={onClose}
        />

        {/* Close button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ delay: 0.2 }}
          onClick={onClose}
          className="absolute top-6 right-6 p-3 rounded-full bg-background/30 backdrop-blur-sm hover:bg-background/50 transition-colors z-10"
        >
          <X className="w-6 h-6 text-muted-foreground" />
        </motion.button>

        {/* Main content */}
        <div className="relative z-10 flex flex-col items-center gap-8 max-w-2xl mx-auto px-6">
          
          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-center"
          >
            <h2 className="text-2xl font-semibold text-foreground mb-2">AI Navigator</h2>
            <p className="text-muted-foreground text-sm">Speak or type to explore the assessment</p>
          </motion.div>

          {/* Central voice button with pulse rings */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="relative"
          >
            <PulseRings isActive={isListening} />
            
            <motion.button
              onClick={toggleListening}
              className={`
                relative w-32 h-32 rounded-full flex items-center justify-center
                transition-all duration-300 shadow-2xl
                ${isListening 
                  ? 'bg-gradient-to-br from-red-500 to-red-600 shadow-red-500/40' 
                  : 'bg-gradient-to-br from-primary/80 to-primary shadow-primary/40'
                }
              `}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isListening ? (
                <MicOff className="w-12 h-12 text-white" />
              ) : (
                <Mic className="w-12 h-12 text-white" />
              )}
            </motion.button>
          </motion.div>

          {/* Voice waves visualization */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="w-64"
          >
            <VoiceWaves isActive={isListening} />
          </motion.div>

          {/* Live transcript */}
          <AnimatePresence>
            {isListening && transcript && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="px-6 py-3 rounded-full bg-primary/10 border border-primary/20"
              >
                <p className="text-foreground text-center">{transcript}...</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Listening indicator text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-sm text-muted-foreground"
          >
            {isListening ? 'Listening...' : 'Tap the microphone to speak'}
          </motion.p>

          {/* Quick Questions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {juryQuestions.slice(0, 4).map((q, i) => (
              <button
                key={i}
                onClick={() => handleQuestionClick(q.question)}
                className="text-xs px-4 py-2 rounded-full bg-background/30 backdrop-blur-sm hover:bg-background/50 border border-border/50 transition-colors truncate max-w-[200px]"
              >
                {q.question}
              </button>
            ))}
          </motion.div>

          {/* Text input */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            onSubmit={handleSubmit}
            className="flex items-center gap-3 w-full max-w-md"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Or type your question..."
              disabled={isListening}
              className="flex-1 bg-background/30 backdrop-blur-sm border border-border/50 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isListening || !input.trim()}
              className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </motion.form>

          {/* Messages panel (collapsible) */}
          <AnimatePresence>
            {messages.length > 1 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full max-w-md bg-background/40 backdrop-blur-xl rounded-2xl border border-border/30 overflow-hidden"
              >
                <div className="p-4 max-h-48 overflow-y-auto space-y-3">
                  {messages.slice(-4).map(message => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-xl px-4 py-2 ${
                        message.type === 'user' 
                          ? 'bg-primary/20 border border-primary/30' 
                          : message.type === 'navigation'
                          ? 'bg-teal-500/10 border border-teal-500/30'
                          : 'bg-secondary/50 border border-border/50'
                      }`}>
                        {message.type === 'navigation' && (
                          <div className="flex items-center gap-2 text-teal-400 text-xs mb-1">
                            <Navigation className="w-3 h-3" />
                            <span>Navigating...</span>
                          </div>
                        )}
                        <p className="text-sm text-foreground leading-relaxed">{message.content}</p>
                      </div>
                    </motion.div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
