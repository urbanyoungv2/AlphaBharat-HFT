import React, { useState } from 'react';
import { generateStrategy } from '../services/geminiService';
import { Sparkles, Code, Play, CheckCircle } from 'lucide-react';

interface StrategyGeneratorProps {
  onStrategyGenerated: (name: string, code: string, language: 'Python' | 'Rust') => void;
  onClose: () => void;
}

export const StrategyGenerator: React.FC<StrategyGeneratorProps> = ({ onStrategyGenerated, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [strategyName, setStrategyName] = useState('');
  const [language, setLanguage] = useState<'Python' | 'Rust'>('Python');

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    const result = await generateStrategy(prompt, language);
    setGeneratedCode(result);
    // Attempt to extract a name if not set
    if (!strategyName) {
        setStrategyName("GenAI_Strategy_" + Math.floor(Math.random() * 1000));
    }
    setIsGenerating(false);
  };

  const handleSave = () => {
    onStrategyGenerated(strategyName, generatedCode, language);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-surface-950 border border-surface-800 rounded-lg w-[800px] h-[600px] flex flex-col shadow-2xl">
        <div className="p-4 border-b border-surface-800 flex justify-between items-center bg-surface-900">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="text-brand-blue" size={20} /> AI Strategy Architect
          </h2>
          <button onClick={onClose} className="text-text-muted hover:text-white">✕</button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel: Inputs */}
          <div className="w-1/3 p-4 border-r border-surface-800 flex flex-col gap-4 bg-surface-950">
             <div>
                <label className="text-xs text-text-secondary font-mono block mb-1">Target Language</label>
                <div className="flex gap-2">
                    <button
                        onClick={() => setLanguage('Python')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded border ${language === 'Python' ? 'bg-blue-500/20 text-blue-400 border-blue-500/50' : 'bg-surface-900 border-surface-800 text-text-muted'}`}
                    >
                        PYTHON
                    </button>
                    <button
                         onClick={() => setLanguage('Rust')}
                         className={`flex-1 py-1.5 text-xs font-bold rounded border ${language === 'Rust' ? 'bg-orange-500/20 text-orange-400 border-orange-500/50' : 'bg-surface-900 border-surface-800 text-text-muted'}`}
                    >
                        RUST
                    </button>
                </div>
             </div>

             <div className="flex-1 flex flex-col">
                <label className="text-xs text-text-secondary font-mono block mb-1">Describe Strategy</label>
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="E.g., Create a mean reversion strategy using Bollinger Bands. Entry when price touches lower band, exit at moving average."
                    className="flex-1 bg-surface-900 border border-surface-800 rounded-md p-3 text-sm text-text-primary resize-none focus:border-brand-blue outline-none"
                />
             </div>

             <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
                className="bg-brand-blue text-white font-bold py-2 rounded-md hover:bg-blue-600 disabled:opacity-50 flex items-center justify-center gap-2"
             >
                {isGenerating ? <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div> : <Sparkles size={16} />}
                Generate Code
             </button>
          </div>

          {/* Right Panel: Output */}
          <div className="flex-1 p-0 flex flex-col bg-[#0d1117]">
             <div className="p-2 bg-surface-900 border-b border-surface-800 flex justify-between items-center">
                 <div className="flex items-center gap-2 text-text-secondary text-xs font-mono">
                    <Code size={14} />
                    <span>Generated Source</span>
                 </div>
                 {generatedCode && (
                    <input
                        type="text"
                        value={strategyName}
                        onChange={(e) => setStrategyName(e.target.value)}
                        className="bg-surface-950 border border-surface-700 rounded px-2 py-0.5 text-xs text-text-primary outline-none"
                        placeholder="Strategy Name"
                    />
                 )}
             </div>

             <div className="flex-1 overflow-auto p-4 font-mono text-sm text-text-secondary">
                 {generatedCode ? (
                     <pre className="whitespace-pre-wrap">{generatedCode}</pre>
                 ) : (
                     <div className="h-full flex flex-col items-center justify-center text-text-muted opacity-30">
                         <Code size={48} />
                         <span className="mt-4 text-xs">Waiting for generation...</span>
                     </div>
                 )}
             </div>

             {generatedCode && (
                 <div className="p-3 border-t border-surface-800 bg-surface-900 flex justify-end">
                     <button
                        onClick={handleSave}
                        className="bg-emerald-600/20 text-emerald-400 border border-emerald-600/50 px-4 py-2 rounded-md text-xs font-bold hover:bg-emerald-600/30 flex items-center gap-2"
                     >
                        <CheckCircle size={14} /> Deploy to Engine
                     </button>
                 </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};
