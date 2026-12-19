import React from 'react';
import { Download, RotateCcw, Camera, Sparkles } from 'lucide-react';
import { Dress } from '../data/dresses';

interface ResultViewProps {
  resultImage: string;
  selectedDress: Dress | null;
  userImagePreview: string | null;
  onTryAnotherDress: () => void;
  onChangePhoto: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  resultImage,
  selectedDress,
  userImagePreview,
  onTryAnotherDress,
  onChangePhoto,
}) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = resultImage;
    const dressSlug = selectedDress ? selectedDress.name.toLowerCase().replace(/\s+/g, '-') : 'dress';
    link.download = `virtual-try-on-${dressSlug}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="try-on-result" className="w-full my-12 animate-fade-in">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100/80 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>AI Transformation Complete</span>
        </div>
        <h2 className="font-serif text-3xl md:text-4xl font-semibold text-stone-900">
          Your Virtual Try-On
        </h2>
        <p className="text-stone-500 text-sm mt-2">
          Here is how <span className="font-semibold text-stone-800">{selectedDress?.name || 'the dress'}</span> looks on you.
        </p>
      </div>

      {/* Main Result Card */}
      <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 md:p-10 border border-stone-200/80 shadow-luxury-hover">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Main Try-On Image (Featured) */}
          <div className="md:col-span-8 flex flex-col items-center">
            <div className="relative w-full max-w-md aspect-[3/4] rounded-2xl overflow-hidden shadow-luxury border border-stone-200/60 bg-stone-100 group">
              <img
                src={resultImage}
                alt="AI Virtual Try-On Result"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-md text-white text-[11px] font-medium tracking-wide uppercase px-3 py-1 rounded-full flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-gold-400" />
                <span>AI Generated Look</span>
              </div>
            </div>
          </div>

          {/* Reference Thumbnails & Details */}
          <div className="md:col-span-4 flex flex-col justify-between h-full space-y-6">
            <div>
              <h3 className="font-serif text-xl font-semibold text-stone-900 mb-4">
                Reference Inputs
              </h3>
              
              <div className="space-y-4">
                {/* Selected Dress Reference */}
                {selectedDress && (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-stone-50 border border-stone-200/60">
                    <img
                      src={selectedDress.image}
                      alt={selectedDress.name}
                      className="w-14 h-18 object-cover rounded-xl border border-stone-200 flex-shrink-0"
                    />
                    <div className="overflow-hidden">
                      <span className="text-[10px] font-bold text-brand-700 uppercase tracking-wider block">
                        Selected Garment
                      </span>
                      <p className="text-xs font-semibold text-stone-900 truncate">
                        {selectedDress.name}
                      </p>
                      {selectedDress.tag && (
                        <span className="text-[10px] text-stone-400 block mt-0.5">
                          {selectedDress.tag}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* User Photo Reference */}
                {userImagePreview && (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-stone-50 border border-stone-200/60">
                    <img
                      src={userImagePreview}
                      alt="Your Photo"
                      className="w-14 h-18 object-cover rounded-xl border border-stone-200 flex-shrink-0"
                    />
                    <div>
                      <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                        Person Reference
                      </span>
                      <p className="text-xs font-semibold text-stone-900">
                        Uploaded Photo
                      </p>
                      <span className="text-[10px] text-stone-400 block mt-0.5">
                        Pose & Identity Preserved
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-4 border-t border-stone-100">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800 transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Image</span>
              </button>

              <button
                type="button"
                onClick={onTryAnotherDress}
                className="w-full py-3 px-4 rounded-xl text-xs font-semibold bg-brand-50 text-brand-800 hover:bg-brand-100 border border-brand-200 transition-colors flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-brand-600" />
                <span>Try Another Dress</span>
              </button>

              <button
                type="button"
                onClick={onChangePhoto}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                <span>Change Photo</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
