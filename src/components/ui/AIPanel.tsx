import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles } from 'lucide-react';
import { juryQuestions, entities, criteria } from '@/data/assessmentData';

interface AIPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  visualization?: 'bar' | 'ranking' | 'comparison' | null;
  data?: any;
}

export default function AIPanel({ isOpen, onClose }: AIPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: "Welcome to the ADEO AI Insights Panel. I can help you analyze the assessment data, compare entities, and uncover patterns.",
      visualization: null
    }
  ]);
  const [input, setInput] = useState('');

  const handleQuestionClick = (question: string) => {
    const userMessage: Message = { id: Date.now().toString(), type: 'user', content: question };
    const aiResponse = generateResponse(question);
    setMessages(prev => [...prev, userMessage, aiResponse]);
  };

  const generateResponse = (question: string): Message => {
    const q = question.toLowerCase();
    
    if (q.includes('maturity') || q.includes('distribution')) {
      const tiers = {
        top: entities.filter(e => e.tier === 'top').length,
        high: entities.filter(e => e.tier === 'high').length,
        medium: entities.filter(e => e.tier === 'medium').length,
        low: entities.filter(e => e.tier === 'low').length,
      };
      return {
        id: Date.now().toString(),
        type: 'ai',
        content: `Distribution: ${tiers.top} Top, ${tiers.high} High, ${tiers.medium} Medium, ${tiers.low} Low performers.`,
        visualization: 'bar',
        data: tiers
      };
    }

    if (q.includes('innovation')) {
      const sorted = [...entities].sort((a, b) => 
        (b.criteriaScores['adaptability-innovation'] || 0) - (a.criteriaScores['adaptability-innovation'] || 0)
      ).slice(0, 5);
      return {
        id: Date.now().toString(),
        type: 'ai',
        content: `Top innovators: ${sorted.map((e, i) => `${i + 1}. ${e.name}`).join(', ')}`,
        visualization: 'ranking',
        data: sorted.map(e => ({ name: e.name, score: e.criteriaScores['adaptability-innovation'] || 0 }))
      };
    }

    const avgScore = entities.reduce((sum, e) => sum + e.overallScore, 0) / entities.length;
    return {
      id: Date.now().toString(),
      type: 'ai',
      content: `The assessment covers ${entities.length} entities across ${criteria.length} criteria. Average score: ${avgScore.toFixed(1)}.`,
      visualization: null
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    handleQuestionClick(input);
    setInput('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed bottom-24 right-6 w-[400px] max-h-[500px] bg-background/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
      >
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">AI Insights</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary/50 rounded-lg">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-xl p-3 text-sm ${msg.type === 'user' ? 'bg-primary/20' : 'bg-secondary/50'}`}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-border">
          <div className="flex flex-wrap gap-2 mb-3">
            {juryQuestions.slice(0, 3).map((q, i) => (
              <button key={i} onClick={() => handleQuestionClick(q.question)} className="text-xs px-3 py-1 rounded-full bg-secondary/50 hover:bg-secondary truncate max-w-[150px]">
                {q.question}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask..." className="flex-1 bg-secondary/50 rounded-lg px-3 py-2 text-sm" />
            <button type="submit" className="p-2 bg-primary rounded-lg"><Send className="w-4 h-4" /></button>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
