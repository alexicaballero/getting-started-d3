# pipeline-viewer

An Angular library for visualizing pipeline inspection data in an unrolled 2D cartesian view.

| Axis | Semantics                                                               |
| ---- | ----------------------------------------------------------------------- |
| X    | Distance along the pipe (meters)                                        |
| Y    | Circumferential angle 0°–360° (clock-face convention, 0° at top / 12 h) |

## Installation

```bash
npm install pipeline-viewer d3
```

## Quick start

```ts
// app.ts
import { PipelineViewerComponent } from 'pipeline-viewer';

@Component({
  imports: [PipelineViewerComponent],
  template: `
    <pv-pipeline-viewer
      [anomalies]="anomalies()"
      [components]="components()"
      [height]="600"
      (anomalyClick)="onAnomalyClick($event)"
      (componentClick)="onComponentClick($event)"
    />
  `,
})
export class AppComponent { ... }
```

## Inputs

| Input            | Type                                       | Default                 | Description                    |
| ---------------- | ------------------------------------------ | ----------------------- | ------------------------------ |
| `anomalies`      | `AnomalyModel[]`                           | `[]`                    | Anomalies to render            |
| `components`     | `PipelineComponent[]`                      | `[]`                    | Structural components          |
| `height`         | `number`                                   | `600`                   | SVG height in px               |
| `width`          | `number \| '100%'`                         | `'100%'`                | Fixed px or responsive         |
| `xDomain`        | `[number, number] \| undefined`            | `undefined`             | Explicit X domain              |
| `initialWindow`  | `number \| undefined`                      | `undefined`             | Initial visible window (m)     |
| `xLabel`         | `string`                                   | `'Distance [m]'`        | X axis label                   |
| `yLabel`         | `string`                                   | `'Circumference [deg]'` | Y axis label                   |
| `showLegend`     | `boolean`                                  | `true`                  | Show/hide legend               |
| `legendPosition` | `'auto'\|'right'\|'bottom'\|'top'\|'left'` | `'auto'`                | Legend position                |
| `legendMode`     | `'inferred'\|'all'`                        | `'inferred'`            | Show only present types or all |
| `colorConfig`    | `PipelineViewerColorConfig`                | `{}`                    | Custom color overrides         |
| `i18n`           | `PipelineViewerI18n`                       | `{}`                    | Tooltip label translations     |
| `extraLayers`    | `ILayer<unknown>[]`                        | `[]`                    | Additional custom layers       |

## Outputs

| Output           | Type                | Description                         |
| ---------------- | ------------------- | ----------------------------------- |
| `anomalyClick`   | `AnomalyModel`      | Emitted when an anomaly is clicked  |
| `componentClick` | `PipelineComponent` | Emitted when a component is clicked |

## Custom colors

```ts
import { PipelineViewerColorConfig } from 'pipeline-viewer';

const colorConfig: PipelineViewerColorConfig = {
  anomaly: { MELO: '#ff6b00', PITTING: '#cc0000' },
  component: { valve: '#0ea5e9' },
};
```

```html
<pv-pipeline-viewer [colorConfig]="colorConfig" ... />
```

## Custom layers (`extraLayers`)

Implement the `ILayer<TData>` interface to add custom rendering layers.
`extraLayers` receive `null` as data on each render call; manage your own data internally.

```ts
import { ILayer, LegendItem } from 'pipeline-viewer';
import * as d3 from 'd3';

export class MarkerLayer implements ILayer<unknown> {
  private group?: d3.Selection<SVGGElement, unknown, null, undefined>;

  init(
    parentG: d3.Selection<SVGGElement, unknown, null, undefined>,
    _vizContainer: HTMLElement,
    _svgNode: SVGSVGElement,
  ): void {
    this.group = parentG.append('g').attr('class', 'layer-markers');
  }

  render(
    _data: unknown,
    xScale: d3.ScaleLinear<number, number>,
    _yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
  ): void {
    // render custom elements using xScale / yScale
  }

  clear(): void {
    this.group?.selectAll('*').remove();
  }
}
```

```html
<pv-pipeline-viewer [extraLayers]="[markerLayer]" ... />
```

## I18n / tooltip labels

```ts
import { PipelineViewerI18n } from 'pipeline-viewer';

const i18n: PipelineViewerI18n = {
  tooltipLabels: {
    type: 'Tipo',
    distance: 'Distancia',
    angle: 'Ángulo',
    span: 'Apertura',
    length: 'Longitud',
  },
};
```

## Building the library

From the workspace root:

```bash
ng build pipeline-viewer
```

The compiled output is placed in `dist/pipeline-viewer/`. The consuming application
resolves `pipeline-viewer` to this directory via the `paths` mapping in `tsconfig.json`.

### Development without building

When developing in the same Angular workspace (without running `ng build pipeline-viewer`),
Angular's AOT compiler cannot statically analyze the `@Component.imports` array through a
`tsconfig.json` path alias. Use a direct relative import for the component, and the alias
for models:

```ts
// Models — path alias works fine
import { AnomalyModel, PipelineComponent } from 'pipeline-viewer';

// Component — use direct relative path for local dev
import { PipelineViewerComponent } from 'path/to/projects/pipeline-viewer/src/lib/pipeline-viewer.component';
```

Once the library is built (`ng build pipeline-viewer`), both imports can use `'pipeline-viewer'`:

```ts
import { PipelineViewerComponent, AnomalyModel } from 'pipeline-viewer';
```

## Peer dependencies

- `@angular/core` ^22.0.0
- `@angular/common` ^22.0.0
- `d3` ^7.9.0
