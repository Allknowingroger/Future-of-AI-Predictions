import React, { useState, useMemo } from 'react';
import { SEED_PREDICTIONS, CATEGORY_COLORS } from './constants';
import { Category, Prediction } from './types';
import { generateMorePredictions } from './services/geminiService';
import PredictionCard from './components/PredictionCard';
import PredictionModal from './components/PredictionModal';
import { LayoutGrid, RefreshCw, Cpu, Brain, Zap, Heart, Shield, Globe, GitCommitHorizontal, Sparkles } from 'lucide-react';

const CATEGORY_ICONS: Record<Category, React.ReactNode> = {
    [Category.WORK]: <Cpu size={16} />,
    [Category.ENTERTAINMENT]: <Zap size={16} />,
    [Category.HEALTH]: <Heart size={16} />,
    [Category.SOCIETY]: <Globe size={16} />,
    [Category.ETHICS]: <Shield size={16} />,
};

type ViewMode = 'grid' | 'timeline';

function App() {
  const [predictions, setPredictions] = useState<Prediction[]>(SEED_PREDICTIONS);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [selectedPrediction, setSelectedPrediction] = useState<Prediction | null>(null);
  const [loadingCategory, setLoadingCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const filteredPredictions = useMemo(() => {
    let preds = predictions;
    if (selectedCategory !== 'All') {
      preds = predictions.filter(p => p.category === selectedCategory);
    }
    // Sort by year for consistency
    return preds.sort((a, b) => a.year - b.year);
  }, [predictions, selectedCategory]);

  const predictionsByYear = useMemo(() => {
    const grouped: Record<number, Prediction[]> = {};
    filteredPredictions.forEach(p => {
      if (!grouped[p.year]) grouped[p.year] = [];
      grouped[p.year].push(p);
    });
    return grouped;
  }, [filteredPredictions]);

  const handleUpdatePrediction = (updated: Prediction) => {
    setPredictions(prev => prev.map(p => p.id === updated.id ? updated : p));
    if (selectedPrediction && selectedPrediction.id === updated.id) {
        setSelectedPrediction(updated);
    }
  };

  const handleGenerateMore = async () => {
    if (selectedCategory === 'All') return;
    setLoadingCategory(selectedCategory);
    const newPredictions = await generateMorePredictions(selectedCategory, predictions.length);
    if (newPredictions.length > 0) {
        setPredictions(prev => [...prev, ...newPredictions]);
    }
    setLoadingCategory(null);
  };

  return (
    <div className="min-h-screen font-sans selection:bg-neon-cyan/20 pb-20">
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/20">
                <Brain className="text-neon-purple" size={18} />
            </div>
            <h1 className="text-xl font-display font-bold text-slate-900 tracking-tight">
              AI Futures
              <span className="hidden sm:inline text-[10px] font-mono ml-2 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50">
                2026–2030
              </span>
            </h1>
          </div>
          
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                title="Grid View"
            >
                <LayoutGrid size={16} />
            </button>
            <button 
                onClick={() => setViewMode('timeline')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'timeline' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                title="Timeline View"
            >
                <GitCommitHorizontal size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        
        {/* Intro */}
        <section className="mb-12 text-center max-w-2xl mx-auto pt-8">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6 text-slate-900">
            Predicting the Inevitable
          </h2>
          <p className="text-slate-500 text-lg leading-relaxed mb-6">
            A curated database of AI milestones that will define the coming decade.
            <br className="hidden md:block" /> From <span className="text-neon-cyan font-bold">autonomous workflows</span> to <span className="text-neon-purple font-bold">augmented humanity</span>.
          </p>
        </section>

        {/* Filters */}
        <div className="mb-12 flex flex-wrap gap-2 justify-center">
            <button
                onClick={() => setSelectedCategory('All')}
                className={`flex items-center px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                    selectedCategory === 'All' 
                    ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200' 
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                }`}
            >
                All
            </button>
            {Object.values(Category).map(cat => (
                <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                        selectedCategory === cat
                        ? CATEGORY_COLORS[cat].replace('text-', 'bg-').replace('border-', 'border-transparent text-white ') 
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                >
                   <span className="mr-2 opacity-70">{CATEGORY_ICONS[cat]}</span>
                   {cat.split(' &')[0]}
                </button>
            ))}
        </div>

        {/* Content */}
        {viewMode === 'grid' ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPredictions.map(prediction => (
                    <PredictionCard 
                        key={prediction.id} 
                        prediction={prediction} 
                        onClick={setSelectedPrediction} 
                        onUpdate={handleUpdatePrediction}
                    />
                ))}
                
                {selectedCategory !== 'All' && (
                    <div 
                        onClick={loadingCategory ? undefined : handleGenerateMore}
                        className={`
                            rounded-2xl border-2 border-dashed border-slate-200 bg-white/50 p-6 
                            flex flex-col items-center justify-center min-h-[250px]
                            transition-all duration-300 group
                            ${loadingCategory ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-neon-cyan/50 hover:bg-white'}
                        `}
                    >
                        {loadingCategory ? (
                            <div className="flex flex-col items-center">
                                <RefreshCw size={32} className="text-neon-cyan mb-4 animate-spin" />
                                <p className="text-neon-cyan font-bold text-sm">Drafting future...</p>
                            </div>
                        ) : (
                            <>
                                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-neon-cyan group-hover:scale-110 transition-all mb-4">
                                    <Sparkles size={20} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-1">Expand Dataset</h3>
                                <p className="text-slate-500 text-center text-xs">
                                    Add more nodes to the <span className="text-neon-cyan font-bold">{selectedCategory}</span> tree
                                </p>
                            </>
                        )}
                    </div>
                )}
            </div>
        ) : (
            // TIMELINE VIEW
            <div className="relative max-w-4xl mx-auto pl-4 md:pl-0">
                <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-slate-200 to-transparent"></div>
                
                {Object.keys(predictionsByYear).sort().map((yearStr) => {
                    const year = parseInt(yearStr);
                    const preds = predictionsByYear[year];
                    return (
                        <div key={year} className="mb-12 relative">
                            {/* Year Marker */}
                            <div className="flex items-center justify-start md:justify-center mb-8 relative z-10">
                                <div className="bg-white border border-slate-200 text-slate-900 px-6 py-1.5 rounded-full text-sm font-bold shadow-sm">
                                    {year}
                                </div>
                            </div>

                            <div className="space-y-8">
                                {preds.map((pred, index) => {
                                    const isEven = index % 2 === 0;
                                    return (
                                        <div key={pred.id} className={`flex flex-col md:flex-row items-center ${isEven ? 'md:flex-row-reverse' : ''} relative`}>
                                            <div className="hidden md:block md:w-1/2"></div>
                                            <div className="absolute left-4 md:left-1/2 w-8 h-px bg-slate-200 transform -translate-y-1/2 top-1/2"></div>
                                            <div className="absolute left-4 md:left-1/2 w-3 h-3 bg-white border-2 border-neon-cyan rounded-full transform -translate-x-1/2 top-1/2 z-20"></div>

                                            {/* Card Container */}
                                            <div className="w-full pl-12 md:pl-0 md:w-1/2 p-2">
                                                <div 
                                                    onClick={() => setSelectedPrediction(pred)}
                                                    className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-neon-cyan/30 transition-all cursor-pointer group"
                                                >
                                                    <span className={`text-[10px] font-bold uppercase tracking-wider mb-2 block ${CATEGORY_COLORS[pred.category].split(' ')[0]}`}>
                                                        {pred.category}
                                                    </span>
                                                    <h3 className="text-slate-900 font-bold mb-2 group-hover:text-neon-cyan transition-colors">{pred.title}</h3>
                                                    <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{pred.description}</p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}

                 {selectedCategory !== 'All' && (
                     <div className="flex justify-center pt-10 relative z-10">
                        <button
                            onClick={loadingCategory ? undefined : handleGenerateMore}
                            disabled={!!loadingCategory}
                            className="bg-slate-900 hover:bg-slate-800 text-white shadow-xl px-8 py-3 rounded-full flex items-center transition-all"
                        >
                            {loadingCategory ? (
                                <RefreshCw size={16} className="animate-spin mr-3" />
                            ) : (
                                <Sparkles size={16} className="mr-3" />
                            )}
                            Extend Future Timeline
                        </button>
                     </div>
                 )}
            </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-20 py-10 bg-slate-50">
        <div className="container mx-auto px-4 text-center text-slate-400 text-xs font-mono">
            <p>Intelligence Core: Google Gemini 2.5 Flash</p>
            <p className="mt-2 opacity-60 italic">Visualizations and predictions are algorithmically generated.</p>
        </div>
      </footer>

      {/* Modal */}
      {selectedPrediction && (
        <PredictionModal 
            prediction={selectedPrediction} 
            onClose={() => setSelectedPrediction(null)} 
            onUpdatePrediction={handleUpdatePrediction}
        />
      )}

    </div>
  );
}

export default App;