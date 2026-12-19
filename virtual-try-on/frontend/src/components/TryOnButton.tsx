import React from 'react';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { Dress } from '../data/dresses';

interface TryOnButtonProps {
  selectedDress: Dress | null;
  hasUserImage: boolean;
  isLoading: boolean;
  onTryOn: () => void;
}

export const TryOnButton: React.FC<TryOnButtonProps> = ({
  selectedDress,
  hasUserImage,
  isLoading,
  onTryOn,
}) => {
  const isReady = !!selectedDress && hasUserImage && !isLoading;

  return (
    <div className="w-full flex flex-col items-center justify-center my-10 px-4">
      {/* Helper Status Tip */}
      <div className="text-xs text-stone-500 font-medium mb-3 flex items-center gap-2">
        {!selectedDress && !hasUserImage && (
          <span>Select a dress and upload your photo to proceed</span>
        )}
        {!selectedDress && hasUserImage && (
          <span>Select a dress from above to try on</span>
        )}
        {selectedDress && !hasUserImage && (
          <span>Upload your photo below to complete setup</span>
        )}
        {selectedDress && hasUserImage && !isLoading && (
          <span className="text-emerald-700 font-semibold flex items-center gap-1.5 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Ready for virtual try-on!
          </span>
        )}
      </div>

      {/* Main Action Button */}
      <button
        id="try-on-submit-btn"
        type="button"
        disabled={!isReady}
        onClick={onTryOn}
        className={`group relative overflow-hidden px-8 md:px-12 py-4 md:py-5 rounded-2xl md:rounded-3xl font-semibold text-sm md:text-base transition-all duration-300 shadow-luxury flex items-center justify-center gap-3 ${
          isLoading
            ? 'bg-stone-800 text-stone-300 cursor-wait'
            : isReady
            ? 'bg-gradient-to-r from-brand-700 via-brand-600 to-brand-800 hover:from-brand-800 hover:to-brand-700 text-white hover:shadow-luxury-hover hover:scale-[1.02] active:scale-[0.98]'
            : 'bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-300/60'
        }`}
      >
        {/* Glow backdrop when ready */}
        {isReady && (
          <div className="absolute inset-0 bg-gradient-to-r from-brand-400/20 to-gold-400/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        )}

        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin text-brand-300" />
            <div className="text-left">
              <span className="block font-semibold text-white">Creating your virtual try-on...</span>
              <span className="block text-[11px] text-stone-300 font-normal">This may take a little while.</span>
            </div>
          </>
        ) : (
          <>
            <Sparkles className={`w-5 h-5 ${isReady ? 'text-gold-400 animate-pulse-subtle' : 'text-stone-400'}`} />
            <span>✨ Try This Dress On</span>
            <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isReady ? 'opacity-90' : 'opacity-40'}`} />
          </>
        )}
      </button>

      {/* Loading subtext indicator */}
      {isLoading && (
        <div className="mt-4 flex flex-col items-center text-center animate-fade-in max-w-sm">
          <div className="flex items-center gap-1.5 text-xs text-brand-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-bounce [animation-delay:0.2s]" />
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-bounce [animation-delay:0.4s]" />
            <span>Processing high-resolution garment simulation</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">
            Analyzing garment silhouette, lighting, and texture fitting...
          </p>
        </div>
      )}
    </div>
  );
};
