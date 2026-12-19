import React from 'react';
import { Dress } from '../data/dresses';
import { DressCard } from './DressCard';

interface DressGridProps {
  dresses: Dress[];
  selectedDress: Dress | null;
  onSelectDress: (dress: Dress) => void;
}

export const DressGrid: React.FC<DressGridProps> = ({
  dresses,
  selectedDress,
  onSelectDress,
}) => {
  return (
    <section id="dress-selection" className="w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100/70 border border-brand-200/50 text-brand-800 text-xs font-semibold tracking-wider uppercase mb-2">
            <span>Step 1</span>
            <span className="w-1 h-1 rounded-full bg-brand-400" />
            <span>Select Garment</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-stone-900">
            Exclusive Collection
          </h2>
          <p className="text-stone-500 text-sm mt-1">
            Choose from our curated 10 designer pieces to try on virtually.
          </p>
        </div>

        {selectedDress && (
          <div className="flex items-center gap-3 p-2.5 px-4 bg-brand-50 border border-brand-200 rounded-2xl animate-fade-in self-start md:self-auto">
            <img
              src={selectedDress.image}
              alt={selectedDress.name}
              className="w-9 h-12 object-cover rounded-lg border border-brand-200"
            />
            <div className="text-left">
              <span className="text-[10px] font-bold tracking-wider text-brand-600 uppercase block">
                Selected
              </span>
              <span className="text-xs font-semibold text-stone-900 line-clamp-1">
                {selectedDress.name}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Grid: 2 cols on mobile, 3 cols on tablet, 4 on lg, 5 on xl desktop */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5 md:gap-6">
        {dresses.map((dress) => (
          <DressCard
            key={dress.id}
            dress={dress}
            isSelected={selectedDress?.id === dress.id}
            onSelect={onSelectDress}
          />
        ))}
      </div>
    </section>
  );
};
