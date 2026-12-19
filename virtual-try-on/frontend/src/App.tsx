import { useState, useEffect } from 'react';
import { Sparkles, Shirt, AlertCircle, ShieldCheck, Zap } from 'lucide-react';
import { dresses, Dress } from './data/dresses';
import { DressGrid } from './components/DressGrid';
import { ImageUpload } from './components/ImageUpload';
import { TryOnButton } from './components/TryOnButton';
import { ResultView } from './components/ResultView';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export function App() {
  const [selectedDress, setSelectedDress] = useState<Dress | null>(null);
  const [userImage, setUserImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);
  const [providerInfo, setProviderInfo] = useState<{
    openai_configured: boolean;
    gemini_configured: boolean;
    active_provider: string;
  } | null>(null);

  // Check backend health on mount
  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then((res) => res.json())
      .then((data) => {
        setServerOnline(true);
        setProviderInfo({
          openai_configured: data.openai_configured,
          gemini_configured: data.gemini_configured,
          active_provider: data.active_provider,
        });
      })
      .catch(() => setServerOnline(false));
  }, []);

  // Update image preview URL when userImage changes
  useEffect(() => {
    if (!userImage) {
      setImagePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(userImage);
    setImagePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [userImage]);

  // Handle Dress Selection
  const handleSelectDress = (dress: Dress) => {
    setSelectedDress(dress);
    setErrorMessage(null);

    // Smooth scroll to upload section if user has not uploaded photo yet
    if (!userImage) {
      setTimeout(() => {
        const uploadEl = document.getElementById('upload-section');
        if (uploadEl) {
          uploadEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    }
  };

  // Handle virtual try-on submission
  const handleTryOn = async () => {
    if (!selectedDress) {
      setErrorMessage('Please select a dress first.');
      return;
    }

    if (!userImage) {
      setErrorMessage('Please upload your photo to proceed.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setResultImage(null);

    try {
      const formData = new FormData();
      formData.append('user_image', userImage);
      formData.append('dress_id', selectedDress.id.toString());

      const response = await fetch(`${API_BASE_URL}/api/try-on`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to create the try-on image. Please try again.');
      }

      setResultImage(data.image);

      // Smooth scroll to result section
      setTimeout(() => {
        const resultEl = document.getElementById('try-on-result');
        if (resultEl) {
          resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 200);
    } catch (err: any) {
      console.error('Virtual try-on error:', err);
      setErrorMessage(
        err.message || 'Unable to create the try-on image. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleTryAnotherDress = () => {
    setResultImage(null);
    setErrorMessage(null);
    const dressEl = document.getElementById('dress-selection');
    if (dressEl) {
      dressEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleChangePhoto = () => {
    setResultImage(null);
    setUserImage(null);
    setErrorMessage(null);
    const uploadEl = document.getElementById('upload-section');
    if (uploadEl) {
      uploadEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      {/* Top Luxury Banner / Navigation */}
      <header className="sticky top-0 z-40 glass-panel border-b border-stone-200/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-stone-900 text-gold-400 flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-lg font-bold tracking-tight text-stone-900 block leading-tight">
                ATELIER AI
              </span>
              <span className="text-[10px] font-semibold text-stone-400 tracking-widest uppercase block -mt-0.5">
                Virtual Try-On Haute Studio
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {providerInfo && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border shadow-sm transition-all duration-300">
                {providerInfo.openai_configured && providerInfo.gemini_configured ? (
                  <span className="text-purple-800 bg-purple-50 border-purple-200 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-600" />
                    <span>Dual AI (Gemini + OpenAI Active)</span>
                  </span>
                ) : providerInfo.gemini_configured ? (
                  <span className="text-blue-800 bg-blue-50 border-blue-200 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-blue-600" />
                    <span>Powered by Google Gemini</span>
                  </span>
                ) : providerInfo.openai_configured ? (
                  <span className="text-emerald-800 bg-emerald-50 border-emerald-200 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    <span>Powered by OpenAI</span>
                  </span>
                ) : (
                  <span className="text-amber-800 bg-amber-50 border-amber-200 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 text-amber-600" />
                    <span>API Key Required (.env)</span>
                  </span>
                )}
              </div>
            )}

            <div className="hidden md:flex items-center gap-1.5 text-stone-500 font-medium px-3 py-1 rounded-full bg-stone-100/80">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Private & Ephemeral</span>
            </div>

            {serverOnline === false && (
              <div className="flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full text-[11px] font-semibold">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Backend Offline</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100/60 border border-brand-200/60 text-brand-800 text-xs font-semibold tracking-wider uppercase mb-4 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Next-Gen Photorealistic AI Fitting</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-stone-900 leading-[1.15]">
            Virtual Dress Try-On
          </h1>

          <p className="text-stone-600 text-base sm:text-lg md:text-xl font-normal mt-4 max-w-2xl mx-auto">
            Choose a dress, upload your photo, and see how it looks on you.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs text-stone-500 font-medium">
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-brand-600" /> 10 Designer Dresses
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-gold-500" /> Identity Preserving AI
            </div>
            <div className="flex items-center gap-1.5">
              <Shirt className="w-4 h-4 text-brand-600" /> High-Fidelity Garment Drape
            </div>
          </div>
        </section>

        {/* Global Error Notification */}
        {errorMessage && !isLoading && (
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3 shadow-sm animate-slide-up">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Action Required</p>
              <p className="text-xs text-rose-700 mt-0.5">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-rose-500 hover:text-rose-700 text-xs font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dress Selection Grid */}
        <div className="mb-14">
          <DressGrid
            dresses={dresses}
            selectedDress={selectedDress}
            onSelectDress={handleSelectDress}
          />
        </div>

        {/* User Photo Upload Section */}
        <div className="max-w-3xl mx-auto mb-8">
          <ImageUpload
            userImage={userImage}
            imagePreviewUrl={imagePreviewUrl}
            onImageSelected={setUserImage}
            errorMessage={errorMessage}
            setErrorMessage={setErrorMessage}
          />
        </div>

        {/* Try-On Button Trigger */}
        <TryOnButton
          selectedDress={selectedDress}
          hasUserImage={!!userImage}
          isLoading={isLoading}
          onTryOn={handleTryOn}
        />

        {/* Result View Display */}
        {resultImage && (
          <ResultView
            resultImage={resultImage}
            selectedDress={selectedDress}
            userImagePreview={imagePreviewUrl}
            onTryAnotherDress={handleTryAnotherDress}
            onChangePhoto={handleChangePhoto}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200/80 bg-white/70 py-8 text-center text-xs text-stone-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Atelier AI Virtual Try-On Studio. All rights reserved.</p>
          <div className="flex items-center gap-4 text-stone-500">
            <span>FastAPI Backend</span>
            <span>•</span>
            <span>OpenAI Image AI</span>
            <span>•</span>
            <span>React + Vite</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
