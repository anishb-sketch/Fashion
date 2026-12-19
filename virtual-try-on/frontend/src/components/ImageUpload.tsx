import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, X, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ImageUploadProps {
  userImage: File | null;
  imagePreviewUrl: string | null;
  onImageSelected: (file: File | null) => void;
  errorMessage: string | null;
  setErrorMessage: (msg: string | null) => void;
}

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const ImageUpload: React.FC<ImageUploadProps> = ({
  userImage,
  imagePreviewUrl,
  onImageSelected,
  errorMessage,
  setErrorMessage,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSetFile = (file: File) => {
    setErrorMessage(null);

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setErrorMessage('Please upload a valid JPG, JPEG, PNG, or WEBP image.');
      return false;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage(`Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 10 MB.`);
      return false;
    }

    onImageSelected(file);
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageSelected(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <section id="upload-section" className="w-full">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100/70 border border-brand-200/50 text-brand-800 text-xs font-semibold tracking-wider uppercase mb-2">
          <span>Step 2</span>
          <span className="w-1 h-1 rounded-full bg-brand-400" />
          <span>Upload Reference</span>
        </div>
        <h2 className="font-serif text-2xl md:text-3xl font-semibold text-stone-900">
          Upload Your Photo
        </h2>
        <p className="text-stone-500 text-sm mt-1">
          For the best result, upload a clear full-body photo.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        id="user-photo-input"
      />

      {/* Upload Box / Preview Area */}
      {!imagePreviewUrl ? (
        <div
          onClick={triggerUpload}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-3xl p-8 md:p-12 text-center cursor-pointer transition-all duration-300 ${
            isDragging
              ? 'border-brand-500 bg-brand-50/80 scale-[1.01] shadow-luxury-hover'
              : 'border-stone-300 bg-white/70 hover:border-brand-400 hover:bg-white shadow-luxury'
          }`}
        >
          <div className="max-w-md mx-auto flex flex-col items-center justify-center">
            <div className="w-16 h-16 mb-4 rounded-2xl bg-brand-100/80 flex items-center justify-center text-brand-600 shadow-inner group-hover:scale-110 transition-transform">
              <UploadCloud className="w-8 h-8" />
            </div>

            <p className="text-stone-800 font-semibold text-base mb-1">
              Click to browse or drag & drop your photo here
            </p>
            <p className="text-stone-400 text-xs mb-4">
              Supported formats: JPG, JPEG, PNG, WEBP (Max 10 MB)
            </p>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-colors shadow-sm">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Choose Photo</span>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-stone-400 border-t border-stone-100 pt-4 w-full">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Full-body or 3/4 view
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Good natural lighting
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative bg-white rounded-3xl p-6 md:p-8 border border-stone-200/80 shadow-luxury flex flex-col sm:flex-row items-center gap-6">
          {/* Image Thumbnail */}
          <div className="relative w-40 h-52 flex-shrink-0 rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shadow-sm group">
            <img
              src={imagePreviewUrl}
              alt="Uploaded user preview"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <span className="text-[11px] text-white font-medium bg-black/60 px-2 py-1 rounded-md">
                Uploaded Photo
              </span>
            </div>
          </div>

          {/* Details & Actions */}
          <div className="flex-1 flex flex-col justify-between w-full h-full py-1 text-center sm:text-left">
            <div>
              <div className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Ready for Try-On</span>
              </div>
              <h4 className="font-serif text-lg font-semibold text-stone-900 truncate max-w-sm">
                {userImage?.name || 'Uploaded photo'}
              </h4>
              <p className="text-xs text-stone-400 mt-0.5">
                {userImage ? `${(userImage.size / (1024 * 1024)).toFixed(2)} MB • ${userImage.type || 'Image'}` : 'Custom reference photo'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-6">
              <button
                type="button"
                onClick={triggerUpload}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-stone-100 text-stone-700 hover:bg-stone-200 transition-colors flex items-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Change Photo</span>
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-100 transition-colors flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5 animate-slide-up">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}
    </section>
  );
};
