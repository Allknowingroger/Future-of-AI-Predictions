import React, { useState } from 'react';
import { Prediction, Category } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { Calendar, Activity, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { generatePredictionImage } from '../services/geminiService';

interface PredictionCardProps {
  prediction: Prediction;
  onClick: (prediction: Prediction) => void;
  onUpdate: (prediction: Prediction) => void;
}

const PredictionCard: React.FC<PredictionCardProps> = ({ prediction, onClick, onUpdate }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const colorClass = CATEGORY_COLORS[prediction.category] || 'text-slate-600 border-slate-200 bg-slate-50';

  const handleGenerateImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isGenerating || prediction.imageUrl) return;

    setIsGenerating(true);
    const imageUrl = await generatePredictionImage(prediction);
    if (imageUrl) {
      onUpdate({ ...prediction, imageUrl });
    }
    setIsGenerating(false);
  };

  return (
    <div 
      onClick={() => onClick(prediction)}
      className={`
        group relative overflow-hidden rounded-2xl border border-slate-200 bg-white
        hover:border-neon-cyan/50 transition-all duration-300 cursor-pointer shadow-sm hover:shadow-xl hover:shadow-slate-200/50
        flex flex-col h-full justify-between hover:-translate-y-1
      `}
    >
      {/* Background Image if available */}
      {prediction.imageUrl && (
        <>
            <img 
                src={prediction.imageUrl} 
                alt={prediction.title} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-white/20 pointer-events-none"></div>
        </>
      )}

      {/* Generate Image Button - Visible if no image */}
      {!prediction.imageUrl && (
        <button
            onClick={handleGenerateImage}
            disabled={isGenerating}
            className={`
                absolute top-4 right-4 z-20 p-2 rounded-full 
                bg-slate-100 hover:bg-neon-cyan/10 text-slate-400 hover:text-neon-cyan 
                border border-slate-200 hover:border-neon-cyan/50 backdrop-blur-md
                transition-all duration-300
                ${isGenerating ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
            `}
            title="Generate AI Visualization"
        >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        </button>
      )}

      <div className="p-6 relative z-10">
        <div className="flex justify-between items-start mb-4">
          <span className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-wider ${colorClass}`}>
            {prediction.category}
          </span>
          <span className="flex items-center text-slate-400 text-sm font-mono bg-slate-100/50 px-2 py-1 rounded-full">
            <Calendar size={12} className="mr-1.5" />
            {prediction.year}
          </span>
        </div>

        <h3 className="text-xl font-display font-bold text-slate-900 mb-3 group-hover:text-neon-cyan transition-colors leading-tight">
          {prediction.title}
        </h3>
        
        <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">
          {prediction.description}
        </p>
      </div>

      <div className="px-6 pb-6 mt-auto relative z-10">
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
           <div className="flex flex-wrap gap-1.5">
              {prediction.tags.slice(0, 2).map(tag => (
                  <span key={tag} className="text-[10px] bg-slate-50 px-2 py-1 rounded text-slate-500 border border-slate-100">
                      #{tag}
                  </span>
              ))}
           </div>
           <div className="p-2 rounded-full bg-slate-50 text-slate-400 group-hover:bg-neon-cyan group-hover:text-white transition-all transform group-hover:rotate-[-45deg]">
              <ArrowRight size={14} />
           </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionCard;