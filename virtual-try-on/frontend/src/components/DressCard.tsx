import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { Dress } from '../data/dresses';

interface DressCardProps {
  dress: Dress;
  isSelected: boolean;
  onSelect: (dress: Dress) => void;
}

export const DressCard: React.FC<DressCardProps> = ({
  dress,
  isSelected,
  onSelect,
}) => {
  return (
    <div
      onClick={() => onSelect(dress)}
      className={`group relative flex flex-col justify-between rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 bg-white ${
        isSelected
          ? 'ring-2 ring-brand-600 ring-offset-2 shadow-luxury-hover scale-[1.02]'
          : 'border border-stone-200/80 shadow-luxury hover:shadow-luxury-hover hover:-translate-y-1 hover:border-brand-300'
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] w-full bg-stone-100 overflow-hidden">
        <img
          src={dress.image}
          alt={dress.name}
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            // Fallback gracefully if image is not loaded yet
            const target = e.target as HTMLImageElement;
            target.onerror = null;
            target.src = `https://placehold.co/600x800/f5efe8/925040?text=${encodeURIComponent(dress.name)}`;
          }}
        />

        {/* Selected Badge */}
        {isSelected && (
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-brand-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-md animate-fade-in">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>Selected</span>
          </div>
        )}

        {/* Category Tag */}
        {dress.tag && (
          <div className="absolute top-3 left-3 z-10 bg-black/40 backdrop-blur-md text-white text-[11px] font-medium tracking-wide uppercase px-2.5 py-0.5 rounded-full">
            {dress.tag}
          </div>
        )}

        {/* Subtle overlay on hover */}
        <div className={`absolute inset-0 transition-opacity duration-300 pointer-events-none ${
          isSelected ? 'bg-brand-900/10' : 'bg-black/0 group-hover:bg-black/5'
        }`} />
      </div>

      {/* Details & Action */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3 bg-white">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
            Item #{dress.id.toString().padStart(2, '0')}
          </span>
          <h3 className="font-serif text-base font-semibold text-stone-900 line-clamp-1 group-hover:text-brand-700 transition-colors">
            {dress.name}
          </h3>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(dress);
          }}
          className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 ${
            isSelected
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-stone-100 text-stone-700 group-hover:bg-brand-50 group-hover:text-brand-700'
          }`}
        >
          {isSelected ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Dress Selected</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 opacity-70" />
              <span>Try This Dress</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
