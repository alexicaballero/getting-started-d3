// Models
export * from './lib/models/anomaly.model';
export * from './lib/models/anomalyType.model';
export * from './lib/models/color-config.model';
export * from './lib/models/component.model';
export * from './lib/models/i18n.model';
export * from './lib/models/legend-item.model';
export * from './lib/models/viewport.model';

// Extension interfaces (public contract for consumers)
export * from './lib/layers/layer.interface';
export * from './lib/renderers/component-renderer.interface';

// Component (named export for reliable static analysis)
export { PipelineViewerComponent } from './lib/pipeline-viewer.component';
