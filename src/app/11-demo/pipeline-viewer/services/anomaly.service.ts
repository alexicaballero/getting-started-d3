import { Injectable } from '@angular/core';

import { Anomaly } from '../models/anomaly.model';
import anomalyData from './anomalies.json';

@Injectable({ providedIn: 'root' })
export class AnomalyService {
  async getAnomalies(): Promise<Anomaly[]> {
    const anomalies = anomalyData as Anomaly[];

    if (!Array.isArray(anomalies)) {
      throw new Error('Invalid anomalies payload.');
    }

    return anomalies;
  }
}
