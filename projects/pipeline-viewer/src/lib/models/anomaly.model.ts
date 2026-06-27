import { AnomalyType } from './anomalyType.model';

export interface AnomalyModel {
  id: string;
  distance: number;
  length: number;
  angle: number;
  angleSpan: number;
  type: AnomalyType;
}
