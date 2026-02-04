import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import type { GradientConfig } from '../types';

interface Props {
  image: HTMLImageElement | null;
  config: GradientConfig;
}

export interface CanvasPreviewHandle {
  getCanvas: () => HTMLCanvasElement | null;
}

const CanvasPreview = forwardRef<CanvasPreviewHandle, Props>(({ image, config }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to image size
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    // Draw image
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0);

    // Draw gradient overlay
    ctx.globalAlpha = config.opacity;

    const sortedStops = [...config.colorStops].sort((a, b) => a.position - b.position);

    let gradient: CanvasGradient;

    if (config.type === 'linear') {
      // Convert angle to start/end points
      const angleRad = ((config.angle - 90) * Math.PI) / 180;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const len = Math.max(canvas.width, canvas.height);
      const dx = Math.cos(angleRad) * len;
      const dy = Math.sin(angleRad) * len;

      gradient = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
    } else {
      // Radial: center to edge
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = Math.max(canvas.width, canvas.height) / 2;
      gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    }

    for (const stop of sortedStops) {
      gradient.addColorStop(stop.position / 100, stop.color);
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }, [image, config]);

  if (!image) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto mb-3 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
          </svg>
          <p>Upload an image to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-full p-4 overflow-auto">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-full rounded-lg shadow-2xl shadow-black/50"
        style={{ objectFit: 'contain' }}
      />
    </div>
  );
});

CanvasPreview.displayName = 'CanvasPreview';

export default CanvasPreview;
