import { Component, inject, OnInit, signal } from '@angular/core';

import { AnomalyModel } from './pipeline-viewer/models/anomaly.model';
import { PipelineComponent } from './pipeline-viewer/models/component.model';
import { AnomalyService } from './pipeline-viewer/services/anomaly.service';
import { ComponentService } from './pipeline-viewer/services/component.service';
import { PipelineViewer } from './pipeline-viewer/pipeline-viewer';

type LegendPosition = 'auto' | 'top' | 'right' | 'bottom' | 'left';

@Component({
  selector: 'app-pipeline-viewer-demo',
  imports: [PipelineViewer],
  templateUrl: './pipeline-viewer-demo.html',
  styleUrl: './pipeline-viewer-demo.scss',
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
