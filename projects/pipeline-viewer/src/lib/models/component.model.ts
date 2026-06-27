export type LineType = 'weld' | 'seam' | 'girth-weld';
export type CircumType = 'flange' | 'bend' | 'reducer' | 'sleeve';
export type BoxType = 'tee' | 'valve' | 'off-take' | 'support';

export interface LineComponent {
  kind: 'line';
  id: string;
  distance: number;
  type: LineType;
}

export interface CircumferenceComponent {
  kind: 'circumference';
  id: string;
  distance: number;
  length: number;
  type: CircumType;
}

export interface BoxComponent {
  kind: 'box';
  id: string;
  distance: number;
  length: number;
  angle: number;
  angleSpan: number;
  type: BoxType;
}

// Discriminated union by `kind`
export type PipelineComponent = LineComponent | CircumferenceComponent | BoxComponent;
