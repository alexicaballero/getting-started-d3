export interface LegendItem {
  key: string;
  label: string;
  color: string;
  group: string;
  symbol: 'line' | 'box' | 'circle' | 'diamond';
  dashed?: boolean;
  softFill?: boolean;
}
