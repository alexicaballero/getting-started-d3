import { AnomalyType } from './anomalyType.model';

export interface Anomaly {
    id: string;
    distance: number;
    length: number;
    angle: number;
    angleSpan: number;
    type: AnomalyType;
}
