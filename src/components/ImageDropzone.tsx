import { useCallback, useState, type DragEvent, type ChangeEvent } from 'react';

interface Props {
  onImageLoad: (img: HTMLImageElement) => void;
}

export default function ImageDropzone({ onImageLoad }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validTypes = ['image/png', 'image/svg+xml'];

  const processFile = useCallback(
    (file: File) => {
      setError(null);
      if (!validTypes.includes(file.type)) {
        setError('Only PNG and SVG files are supported.');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => onImageLoad(img);
        img.onerror = () => setError('Failed to load image.');
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    },
    [onImageLoad],
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const handleFileInput = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`
        relative flex flex-col items-center justify-center gap-3
        rounded-xl border-2 border-dashed p-10 transition-all duration-200 cursor-pointer
        ${
          isDragging
            ? 'border-violet-500 bg-violet-500/10 scale-[1.01]'
            : 'border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 hover:bg-zinc-800/50'
        }
      `}
      onClick={() => document.getElementById('file-input')?.click()}
    >
      {/* Upload icon */}
      <svg
        className={`w-12 h-12 transition-colors ${isDragging ? 'text-violet-400' : 'text-zinc-500'}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
        />
      </svg>

      <div className="text-center">
        <p className="text-sm font-medium text-zinc-300">
          Drop an image here or <span className="text-violet-400 underline">browse</span>
        </p>
        <p className="text-xs text-zinc-500 mt-1">PNG and SVG files supported</p>
      </div>

      {error && (
        <p className="text-xs text-red-400 mt-1 animate-pulse">{error}</p>
      )}

      <input
        id="file-input"
        type="file"
        accept=".png,.svg,image/png,image/svg+xml"
        className="hidden"
        onChange={handleFileInput}
      />
    </div>
  );
}
