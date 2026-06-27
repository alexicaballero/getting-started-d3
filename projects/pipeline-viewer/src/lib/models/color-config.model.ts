import { AnomalyType } from './anomalyType.model';
import { BoxType, CircumType, LineType } from './component.model';

export type ComponentType = LineType | CircumType | BoxType;

export interface PipelineViewerColorConfig {
  anomaly?: Partial<Record<AnomalyType, string>>;
  component?: Partial<Record<ComponentType, string>>;
}
