import type { CanvasPreviewHandle } from './CanvasPreview';
import type { RefObject } from 'react';

interface Props {
  canvasRef: RefObject<CanvasPreviewHandle | null>;
  disabled: boolean;
}

export default function DownloadButton({ canvasRef, disabled }: Props) {
  const handleDownload = () => {
    const canvas = canvasRef.current?.getCanvas();
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `gradify-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <button
      onClick={handleDownload}
      disabled={disabled}
      className={`
        w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold
        transition-all duration-200
        ${
          disabled
            ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
            : 'bg-violet-600 hover:bg-violet-500 active:scale-[0.98] text-white shadow-lg shadow-violet-600/25'
        }
      `}
    >
      <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
        />
      </svg>
      Export PNG
    </button>
  );
}
