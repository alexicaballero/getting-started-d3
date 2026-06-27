import { Injectable } from '@angular/core';

import { PipelineComponent } from '../models/component.model';
import componentData from './components.json';

@Injectable({ providedIn: 'root' })
export class ComponentService {
  async getComponents(): Promise<PipelineComponent[]> {
    const components = componentData as PipelineComponent[];

    if (!Array.isArray(components)) {
      throw new Error('Invalid components payload.');
    }

    return components;
  }
}
