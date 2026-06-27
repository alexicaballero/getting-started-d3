import * as d3 from 'd3';

import { componentLabels } from '../config/color-scales';
import { PipelineViewerI18n } from '../models/i18n.model';
import { BoxType, CircumType, LineType, PipelineComponent } from '../models/component.model';
import { IComponentRenderer } from '../renderers/component-renderer.interface';
import { BoxComponentRenderer } from '../renderers/box-component.renderer';
import { CircumferenceComponentRenderer } from '../renderers/circumference-component.renderer';
import { LineComponentRenderer } from '../renderers/line-component.renderer';
import { TooltipController } from '../utils/tooltip.controller';
import { ILayer } from './layer.interface';

type ComponentType = LineType | CircumType | BoxType;

export class ComponentLayer implements ILayer<PipelineComponent[]> {
  private layerGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private tooltip?: TooltipController;

  private readonly renderers = new Map<
    PipelineComponent['kind'],
    IComponentRenderer<PipelineComponent>
  >([
    ['line', new LineComponentRenderer()],
    ['circumference', new CircumferenceComponentRenderer()],
    ['box', new BoxComponentRenderer()],
  ]);

  constructor(
    private readonly colorResolver: (type: ComponentType) => string,
    private readonly onClickCallback?: (component: PipelineComponent) => void,
    private readonly i18n?: PipelineViewerI18n,
  ) {}

  init(
    parentG: d3.Selection<SVGGElement, unknown, null, undefined>,
    vizContainer: HTMLElement,
    svgNode: SVGSVGElement,
  ): void {
    this.layerGroup = parentG.append('g').attr('class', 'layer-components');
    this.tooltip = new TooltipController(vizContainer, svgNode);
  }

  render(
    data: PipelineComponent[],
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
  ): void {
    if (!this.layerGroup) return;

    const byKind = new Map<PipelineComponent['kind'], PipelineComponent[]>();
    for (const item of data) {
      const bucket = byKind.get(item.kind) ?? [];
      bucket.push(item);
      byKind.set(item.kind, bucket);
    }

    for (const [kind, items] of byKind) {
      this.renderers
        .get(kind)
        ?.render(this.layerGroup, items, xScale, yScale, chartHeight, this.colorResolver);
    }

    this.layerGroup
      .selectAll<SVGElement, PipelineComponent>('.component')
      .on('mouseover', (event, d) => {
        this.tooltip?.show(event as MouseEvent, this.buildTooltipHtml(d));
      })
      .on('mousemove', (event) => {
        this.tooltip?.move(event as MouseEvent);
      })
      .on('mouseout', () => {
        this.tooltip?.hide();
      })
      .on('click', (_event, d) => {
        this.onClickCallback?.(d);
      });
  }

  clear(): void {
    this.layerGroup?.selectAll('*').remove();
  }

  destroy(): void {
    this.tooltip?.destroy();
  }

  private buildTooltipHtml(d: PipelineComponent): string {
    const labels = this.i18n?.tooltipLabels;
    const rows: string[] = [
      `<div><strong>${labels?.type ?? 'Type'}:</strong> ${componentLabels[d.type]}</div>`,
      `<div><strong>${labels?.distance ?? 'Distance'}:</strong> ${d.distance} m</div>`,
    ];

    if (d.kind === 'circumference') {
      rows.push(`<div><strong>${labels?.length ?? 'Length'}:</strong> ${d.length} m</div>`);
    } else if (d.kind === 'box') {
      rows.push(`<div><strong>${labels?.length ?? 'Length'}:</strong> ${d.length} m</div>`);
      rows.push(`<div><strong>${labels?.angle ?? 'Angle'}:</strong> ${d.angle}°</div>`);
      rows.push(`<div><strong>${labels?.span ?? 'Span'}:</strong> ${d.angleSpan}°</div>`);
    }

    return rows.join('');
  }
}
