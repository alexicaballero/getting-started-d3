import * as d3 from 'd3';

import { AnomalyType } from '../models/anomalyType.model';
import { BoxType, CircumType, LineType } from '../models/component.model';

export type PipelineCategoryType = AnomalyType | LineType | CircumType | BoxType;

export const anomalyTypes: AnomalyType[] = ['MELO', 'PITTING', 'RUSH'];

export const lineTypes: LineType[] = ['weld', 'seam', 'girth-weld'];
export const circumTypes: CircumType[] = ['flange', 'bend', 'reducer', 'sleeve'];
export const boxTypes: BoxType[] = ['tee', 'valve', 'off-take', 'support'];

export const componentTypes: Array<LineType | CircumType | BoxType> = [
  ...lineTypes,
  ...circumTypes,
  ...boxTypes,
];

export const anomalyColorScale = d3
  .scaleOrdinal<AnomalyType, string>()
  .domain(anomalyTypes)
  .range(['#f97316', '#ef4444', '#a855f7'])
  .unknown('#9ca3af');

export const componentColorScale = d3
  .scaleOrdinal<LineType | CircumType | BoxType, string>()
  .domain(componentTypes)
  .range([
    '#64748b',
    '#94a3b8',
    '#475569',
    '#0ea5e9',
    '#22c55e',
    '#84cc16',
    '#06b6d4',
    '#f59e0b',
    '#ec4899',
    '#8b5cf6',
    '#14b8a6',
  ])
  .unknown('#9ca3af');

export const anomalyLabels: Record<AnomalyType, string> = {
  MELO: 'MELO',
  PITTING: 'PITTING',
  RUSH: 'RUSH',
};

export const componentLabels: Record<LineType | CircumType | BoxType, string> = {
  weld: 'Weld',
  seam: 'Seam',
  'girth-weld': 'Girth weld',
  flange: 'Flange',
  bend: 'Bend',
  reducer: 'Reducer',
  sleeve: 'Sleeve',
  tee: 'Tee',
  valve: 'Valve',
  'off-take': 'Off-take',
  support: 'Support',
};
