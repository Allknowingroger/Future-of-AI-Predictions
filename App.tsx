import React, { useState, useMemo } from 'react';
import { SEED_PREDICTIONS, CATEGORY_COLORS } from './constants';
import { Category, Prediction } from './types';
import { generateMorePredictions } from './services/geminiService';
import PredictionCard from './components/PredictionCard';
import PredictionModal from './components/PredictionModal';
import { LayoutGrid, RefreshCw, Cpu, Brain, Zap, Heart, Shield, Globe, GitCommitHorizontal, Sparkles, Search, Filter, X } from 'lucide-react';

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
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [selectedImpact, setSelectedImpact] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPrediction, setSelectedPrediction] = useState<Prediction | null>(null);
  const [loadingCategory, setLoadingCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [visibleCount, setVisibleCount] = useState<number>(24);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: predictions.length };
    Object.values(Category).forEach(cat => {
      counts[cat] = predictions.filter(p => p.category === cat).length;
    });
    return counts;
  }, [predictions]);

  const filteredPredictions = useMemo(() => {
    let preds = predictions;

    if (selectedCategory !== 'All') {
      preds = preds.filter(p => p.category === selectedCategory);
    }

    if (selectedYear !== 'All') {
      preds = preds.filter(p => p.year === selectedYear);
    }

    if (selectedImpact !== 'All') {
      preds = preds.filter(p => p.impactLevel === selectedImpact);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      preds = preds.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Sort by year for consistency
    return preds.sort((a, b) => a.year - b.year);
  }, [predictions, selectedCategory, selectedYear, selectedImpact, searchQuery]);

  const displayedPredictions = useMemo(() => {
    if (viewMode === 'timeline') return filteredPredictions;
    return filteredPredictions.slice(0, visibleCount);
  }, [filteredPredictions, visibleCount, viewMode]);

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

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedYear('All');
    setSelectedImpact('All');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen font-sans selection:bg-neon-cyan/20 pb-20 bg-slate-50">
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-neon-purple/10 flex items-center justify-center border border-neon-purple/20">
                <Brain className="text-neon-purple" size={18} />
            </div>
            <h1 className="text-xl font-display font-bold text-slate-900 tracking-tight flex items-center">
              AI Futures
              <span className="text-[10px] font-mono ml-2.5 text-neon-purple bg-neon-purple/10 border border-neon-purple/20 px-2.5 py-0.5 rounded-full font-semibold">
                {predictions.length} Predictions
              </span>
            </h1>
          </div>
          
          <div className="flex items-center space-x-2">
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
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        
        {/* Intro */}
        <section className="mb-10 text-center max-w-3xl mx-auto pt-6">
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-4 text-slate-900">
            130 Milestones Shaping 2026–2030
          </h2>
          <p className="text-slate-500 text-base md:text-lg leading-relaxed">
            An interactive repository of <span className="font-semibold text-slate-900">{predictions.length} AI predictions</span> spanning autonomous economies, neural health, generative entertainment, and synthetic ethics.
          </p>
        </section>

        {/* Search & Filter Bar */}
        <div className="mb-8 max-w-4xl mx-auto space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-center">
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search predictions, topics, or technologies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-neon-purple focus:ring-2 focus:ring-neon-purple/20 transition-all shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Year Selector */}
            <div className="flex items-center space-x-1 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              <span className="text-xs font-semibold text-slate-400 mr-1 hidden sm:inline">Year:</span>
              <button
                onClick={() => setSelectedYear('All')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                  selectedYear === 'All'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                All Years
              </button>
              {[2026, 2027, 2028, 2029, 2030].map(y => (
                <button
                  key={y}
                  onClick={() => setSelectedYear(y)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    selectedYear === y
                      ? 'bg-neon-purple text-white border-neon-purple shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>

            {/* Impact Filter */}
            <div className="w-full md:w-auto">
              <select
                value={selectedImpact}
                onChange={(e) => setSelectedImpact(e.target.value)}
                className="w-full md:w-auto px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-neon-purple shadow-sm cursor-pointer"
              >
                <option value="All">All Impact Levels</option>
                <option value="Low">Low Impact</option>
                <option value="Medium">Medium Impact</option>
                <option value="High">High Impact</option>
                <option value="Transformative">Transformative Impact</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 justify-center pt-2">
              <button
                  onClick={() => { setSelectedCategory('All'); setVisibleCount(24); }}
                  className={`flex items-center px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                      selectedCategory === 'All' 
                      ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
              >
                  All Categories
                  <span className={`ml-2 px-1.5 py-0.5 text-[10px] rounded-full ${selectedCategory === 'All' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {categoryCounts['All']}
                  </span>
              </button>
              {Object.values(Category).map(cat => (
                  <button
                      key={cat}
                      onClick={() => { setSelectedCategory(cat); setVisibleCount(24); }}
                      className={`flex items-center px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                          selectedCategory === cat
                          ? CATEGORY_COLORS[cat].replace('text-', 'bg-').replace('border-', 'border-transparent text-white ') 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                     <span className="mr-2 opacity-80">{CATEGORY_ICONS[cat]}</span>
                     {cat.split(' &')[0]}
                     <span className={`ml-2 px-1.5 py-0.5 text-[10px] rounded-full ${selectedCategory === cat ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'}`}>
                        {categoryCounts[cat] || 0}
                     </span>
                  </button>
              ))}
          </div>

          {/* Active Filter Summary Bar */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-2 pt-1">
            <div>
              Showing <span className="font-bold text-slate-900">{displayedPredictions.length}</span> of <span className="font-bold text-slate-900">{filteredPredictions.length}</span> predictions
              {(selectedCategory !== 'All' || selectedYear !== 'All' || selectedImpact !== 'All' || searchQuery) && (
                <span> (Filtered)</span>
              )}
            </div>
            {(selectedCategory !== 'All' || selectedYear !== 'All' || selectedImpact !== 'All' || searchQuery) && (
              <button
                onClick={resetFilters}
                className="text-neon-purple hover:underline font-semibold flex items-center"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {filteredPredictions.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl max-w-md mx-auto my-8">
            <Filter size={36} className="text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800 mb-1">No predictions found</h3>
            <p className="text-slate-500 text-xs mb-4">Try relaxing your search query or filters.</p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {displayedPredictions.map(prediction => (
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
                                     Generate additional node predictions for <span className="text-neon-cyan font-bold">{selectedCategory}</span>
                                 </p>
                             </>
                         )}
                     </div>
                 )}
             </div>

             {/* Load More Button if filtered predictions > displayed count */}
             {filteredPredictions.length > visibleCount && (
               <div className="flex justify-center mt-12">
                 <button
                   onClick={() => setVisibleCount(prev => prev + 24)}
                   className="px-8 py-3 bg-white border border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50 shadow-sm rounded-full text-xs font-bold transition-all flex items-center space-x-2"
                 >
                   <span>Load More Predictions ({filteredPredictions.length - visibleCount} remaining)</span>
                 </button>
               </div>
             )}
            </>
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
                                <div className="bg-slate-900 border border-slate-800 text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-md">
                                    {year} ({preds.length} Predictions)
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
            <p className="mt-2 opacity-60 italic">Interactive database of 130 future AI milestones (2026–2030).</p>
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
