import { useCallback } from 'react';
import type { GradientConfig, ColorStop } from '../types';

interface Props {
  config: GradientConfig;
  onChange: (config: GradientConfig) => void;
}

let stopIdCounter = 0;
function newId(): string {
  return `stop-${++stopIdCounter}-${Date.now()}`;
}

export default function GradientEditor({ config, onChange }: Props) {
  const update = useCallback(
    (partial: Partial<GradientConfig>) => onChange({ ...config, ...partial }),
    [config, onChange],
  );

  const updateStop = useCallback(
    (id: string, partial: Partial<ColorStop>) => {
      const colorStops = config.colorStops.map((s) =>
        s.id === id ? { ...s, ...partial } : s,
      );
      update({ colorStops });
    },
    [config.colorStops, update],
  );

  const addStop = useCallback(() => {
    const newStop: ColorStop = {
      id: newId(),
      color: '#8b5cf6',
      position: 50,
    };
    update({ colorStops: [...config.colorStops, newStop].sort((a, b) => a.position - b.position) });
  }, [config.colorStops, update]);

  const removeStop = useCallback(
    (id: string) => {
      if (config.colorStops.length <= 2) return; // minimum 2 stops
      update({ colorStops: config.colorStops.filter((s) => s.id !== id) });
    },
    [config.colorStops, update],
  );

  // Build CSS gradient preview
  const gradientPreview = (() => {
    const stops = [...config.colorStops]
      .sort((a, b) => a.position - b.position)
      .map((s) => `${s.color} ${s.position}%`)
      .join(', ');
    if (config.type === 'linear') {
      return `linear-gradient(${config.angle}deg, ${stops})`;
    }
    return `radial-gradient(circle, ${stops})`;
  })();

  return (
    <div className="flex flex-col gap-5">
      {/* Gradient preview bar */}
      <div
        className="h-8 w-full rounded-lg border border-zinc-700"
        style={{ background: gradientPreview }}
      />

      {/* Type toggle */}
      <div>
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
          Type
        </label>
        <div className="flex rounded-lg overflow-hidden border border-zinc-700">
          {(['linear', 'radial'] as const).map((t) => (
            <button
              key={t}
              onClick={() => update({ type: t })}
              className={`flex-1 py-2 text-sm font-medium capitalize transition-colors ${
                config.type === t
                  ? 'bg-violet-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Angle (linear only) */}
      {config.type === 'linear' && (
        <div>
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
            Angle — {config.angle}°
          </label>
          <input
            type="range"
            min={0}
            max={360}
            value={config.angle}
            onChange={(e) => update({ angle: Number(e.target.value) })}
            className="w-full accent-violet-500"
          />
          {/* Quick-angle buttons */}
          <div className="flex gap-1.5 mt-2">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <button
                key={a}
                onClick={() => update({ angle: a })}
                className={`flex-1 py-1 text-xs rounded transition-colors ${
                  config.angle === a
                    ? 'bg-violet-600 text-white'
                    : 'bg-zinc-800 text-zinc-500 hover:bg-zinc-700'
                }`}
              >
                {a}°
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Opacity */}
      <div>
        <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 block">
          Overlay Opacity — {Math.round(config.opacity * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(config.opacity * 100)}
          onChange={(e) => update({ opacity: Number(e.target.value) / 100 })}
          className="w-full accent-violet-500"
        />
      </div>

      {/* Color Stops */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Color Stops
          </label>
          <button
            onClick={addStop}
            className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Stop
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {[...config.colorStops]
            .sort((a, b) => a.position - b.position)
            .map((stop) => (
              <div
                key={stop.id}
                className="flex items-center gap-2 bg-zinc-800/80 rounded-lg p-2.5 border border-zinc-700/50"
              >
                {/* Color picker */}
                <div className="relative">
                  <input
                    type="color"
                    value={stop.color}
                    onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                    className="w-8 h-8 rounded-md cursor-pointer border-0 p-0 bg-transparent"
                  />
                </div>

                {/* Hex display */}
                <span className="text-xs text-zinc-400 font-mono w-16">
                  {stop.color.toUpperCase()}
                </span>

                {/* Position slider */}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stop.position}
                  onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
                  className="flex-1 accent-violet-500"
                />
                <span className="text-xs text-zinc-500 w-8 text-right">{stop.position}%</span>

                {/* Remove */}
                <button
                  onClick={() => removeStop(stop.id)}
                  disabled={config.colorStops.length <= 2}
                  className="text-zinc-600 hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
