import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, RotateCcw } from 'lucide-react';

export function SealPlaceholder() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFileError('Please choose an image file (PNG, JPG, or SVG).');
      return;
    }

    setFileError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setPreviewUrl(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div className="relative group">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label={
            previewUrl
              ? 'Change official school seal preview image'
              : 'Official school seal placeholder — click to preview a seal image'
          }
          className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#071636] border-2 border-dashed border-[#FACC15]/85 flex flex-col items-center justify-center p-2 text-center transition-colors duration-150 hover:border-[#FDE047] hover:bg-[#0B2252] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#091E4A] overflow-hidden cursor-pointer"
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Uploaded school seal preview"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-full"
            />
          ) : (
            <>
              {/* Inner decorative concentric crest ring */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-1.5 rounded-full border border-[#3B82F6]/45"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="w-9 h-9 text-[#FACC15] mb-0.5 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <path
                  d="M32 8L50 15V31C50 42.5 42.2 51.4 32 55C21.8 51.4 14 42.5 14 31V15L32 8Z"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 16V45M23 26H41"
                  strokeLinecap="round"
                  className="text-[#60A5FA]"
                  stroke="currentColor"
                />
                <circle
                  cx="32"
                  cy="26"
                  r="4"
                  className="text-[#FACC15]"
                  stroke="currentColor"
                />
              </svg>
              <span className="text-[11px] font-semibold tracking-wide text-[#FEF08A] leading-tight px-2">
                Official Seal
              </span>
              <span className="text-[10px] text-[#BFDBFE] leading-tight">
                Placeholder
              </span>
            </>
          )}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#DBEAFE] hover:text-[#FDE047] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
        >
          <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{previewUrl ? 'Replace Seal' : 'Preview Seal'}</span>
        </button>

        {previewUrl && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="Restore official seal placeholder"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#FACC15] hover:text-[#FEF08A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {fileError && (
        <p className="text-xs text-[#FECACA] text-center max-w-[160px]" role="alert">
          {fileError}
        </p>
      )}
    </div>
  );
}
