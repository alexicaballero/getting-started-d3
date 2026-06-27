import { Injectable } from '@angular/core';

import { AnomalyModel } from '../models/anomaly.model';
import anomalyData from './anomalies.json';

@Injectable({ providedIn: 'root' })
export class AnomalyService {
  async getAnomalies(): Promise<AnomalyModel[]> {
    const anomalies = anomalyData as AnomalyModel[];

    if (!Array.isArray(anomalies)) {
      throw new Error('Invalid anomalies payload.');
    }

    return anomalies;
  }
}
