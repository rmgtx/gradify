export interface ColorStop {
  id: string;
  color: string;
  position: number; // 0–100
}

export type GradientType = 'linear' | 'radial';

export interface GradientConfig {
  type: GradientType;
  angle: number; // 0–360 for linear
  colorStops: ColorStop[];
  opacity: number; // 0–1
}
