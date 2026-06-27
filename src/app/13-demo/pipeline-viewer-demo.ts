import { Component, inject, OnInit, signal } from '@angular/core';

import { AnomalyModel, PipelineComponent, PipelineViewerComponent } from 'pipeline-viewer';
import { AnomalyService } from './services/anomaly.service';
import { ComponentService } from './services/component.service';

type LegendPosition = 'auto' | 'top' | 'right' | 'bottom' | 'left';

@Component({
  selector: 'app-pipeline-viewer-demo',
  imports: [PipelineViewerComponent],
  templateUrl: './pipeline-viewer-demo.html',
  styleUrls: ['./pipeline-viewer-demo.scss'],
})
export class PipelineViewerDemo implements OnInit {
  private readonly anomalyService = inject(AnomalyService);
  private readonly componentService = inject(ComponentService);

  readonly legendPositions: LegendPosition[] = ['auto', 'top', 'right', 'bottom', 'left'];
  readonly legendPosition = signal<LegendPosition>('right');
  readonly showLegend = signal(true);

  readonly anomalies = signal<AnomalyModel[]>([]);
  readonly components = signal<PipelineComponent[]>([]);

  async ngOnInit(): Promise<void> {
    const [anomalies, components] = await Promise.all([
      this.anomalyService.getAnomalies(),
      this.componentService.getComponents(),
    ]);
    this.anomalies.set(anomalies);
    this.components.set(components);
  }
}
