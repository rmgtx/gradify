import { useState, useRef, useCallback } from 'react';
import './index.css';
import ImageDropzone from './components/ImageDropzone';
import GradientEditor from './components/GradientEditor';
import CanvasPreview, { type CanvasPreviewHandle } from './components/CanvasPreview';
import DownloadButton from './components/DownloadButton';
import type { GradientConfig } from './types';

const defaultConfig: GradientConfig = {
  type: 'linear',
  angle: 135,
  opacity: 0.6,
  colorStops: [
    { id: 'default-1', color: '#7c3aed', position: 0 },
    { id: 'default-2', color: '#2dd4bf', position: 100 },
  ],
};

export default function App() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [config, setConfig] = useState<GradientConfig>(defaultConfig);
  const canvasRef = useRef<CanvasPreviewHandle>(null);

  const handleImageLoad = useCallback((img: HTMLImageElement) => {
    setImage(img);
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-teal-400 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
            </svg>
          </div>
          <h1 className="text-base font-bold tracking-tight">
            Gradify
          </h1>
          <span className="text-[10px] text-zinc-500 font-medium bg-zinc-800 px-1.5 py-0.5 rounded-md">
            v1.0
          </span>
        </div>
      </header>

      {/* Main content — split panel */}
      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* Sidebar / Editor panel */}
        <aside className="w-full md:w-80 lg:w-88 shrink-0 border-b md:border-b-0 md:border-r border-zinc-800/80 bg-zinc-900/50 overflow-y-auto custom-scrollbar">
          <div className="p-4 flex flex-col gap-5">
            {/* Section: Image */}
            <section>
              <h2 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-3">
                Image
              </h2>
              <ImageDropzone onImageLoad={handleImageLoad} />
              {image && (
                <div className="mt-2 flex items-center gap-2 text-xs text-zinc-500">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  {image.naturalWidth} × {image.naturalHeight}px
                  <button
                    onClick={() => setImage(null)}
                    className="ml-auto text-zinc-600 hover:text-red-400 transition-colors text-xs"
                  >
                    Remove
                  </button>
                </div>
              )}
            </section>

            {/* Section: Gradient */}
            <section>
              <h2 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-3">
                Gradient
              </h2>
              <GradientEditor config={config} onChange={setConfig} />
            </section>

            {/* Section: Export */}
            <section>
              <h2 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest mb-3">
                Export
              </h2>
              <DownloadButton canvasRef={canvasRef} disabled={!image} />
            </section>

            {/* Reset */}
            <button
              onClick={() => {
                setConfig(defaultConfig);
                setImage(null);
              }}
              className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors text-center py-2"
            >
              Reset All
            </button>
          </div>
        </aside>

        {/* Canvas area */}
        <main className="flex-1 bg-zinc-950 relative overflow-hidden">
          {/* Checkerboard background pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `
                linear-gradient(45deg, #fff 25%, transparent 25%),
                linear-gradient(-45deg, #fff 25%, transparent 25%),
                linear-gradient(45deg, transparent 75%, #fff 75%),
                linear-gradient(-45deg, transparent 75%, #fff 75%)
              `,
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
            }}
          />
          <CanvasPreview ref={canvasRef} image={image} config={config} />
        </main>
      </div>
    </div>
  );
}
