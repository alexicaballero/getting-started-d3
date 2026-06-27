import * as d3 from 'd3';

import { componentLabels } from '../config/color-scales';
import { BoxType, CircumType, LineType, PipelineComponent } from '../models/component.model';
import { IComponentRenderer } from '../renderers/component-renderer.interface';
import { BoxComponentRenderer } from '../renderers/box-component.renderer';
import { CircumferenceComponentRenderer } from '../renderers/circumference-component.renderer';
import { LineComponentRenderer } from '../renderers/line-component.renderer';

type ComponentType = LineType | CircumType | BoxType;

export class ComponentLayer {
  private layerGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private tooltip?: d3.Selection<HTMLDivElement, unknown, HTMLElement, unknown>;
  private svgNode?: SVGSVGElement;

  private readonly renderers = new Map<PipelineComponent['kind'], IComponentRenderer<any>>([
    ['line', new LineComponentRenderer()],
    ['circumference', new CircumferenceComponentRenderer()],
    ['box', new BoxComponentRenderer()],
  ]);

  init(
    parentG: d3.Selection<SVGGElement, unknown, null, undefined>,
    vizContainer: HTMLElement,
    svgNode: SVGSVGElement,
  ): void {
    this.svgNode = svgNode;
    this.layerGroup = parentG
      .append('g')
      .attr('class', 'layer-components') as unknown as d3.Selection<
      SVGGElement,
      unknown,
      null,
      undefined
    >;

    this.tooltip = d3
      .select<HTMLElement, unknown>(vizContainer)
      .append('div')
      .attr('class', 'd3-tooltip')
      .style('opacity', 0) as unknown as d3.Selection<
      HTMLDivElement,
      unknown,
      HTMLElement,
      unknown
    >;
  }

  render(
    data: PipelineComponent[],
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
    colorResolver: (type: ComponentType) => string,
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
        ?.render(this.layerGroup, items, xScale, yScale, chartHeight, colorResolver);
    }

    this.layerGroup
      .selectAll<SVGElement, PipelineComponent>('.component')
      .on('mouseover', (event, d) => this.showTooltip(event as MouseEvent, d))
      .on('mousemove', (event) => this.moveTooltip(event as MouseEvent))
      .on('mouseout', () => this.hideTooltip());
  }

  clear(): void {
    this.layerGroup?.selectAll('*').remove();
  }

  private showTooltip(event: MouseEvent, d: PipelineComponent): void {
    if (!this.tooltip || !this.svgNode) return;

    const [x, y] = d3.pointer(event, this.svgNode);

    const rows: string[] = [
      `<div><strong>Tipo:</strong> ${componentLabels[d.type]}</div>`,
      `<div><strong>Distancia:</strong> ${d.distance} m</div>`,
    ];

    if (d.kind === 'circumference') {
      rows.push(`<div><strong>Longitud:</strong> ${d.length} m</div>`);
    } else if (d.kind === 'box') {
      rows.push(`<div><strong>Longitud:</strong> ${d.length} m</div>`);
      rows.push(`<div><strong>Ángulo:</strong> ${d.angle}°</div>`);
      rows.push(`<div><strong>Span:</strong> ${d.angleSpan}°</div>`);
    }

    this.tooltip
      .html(rows.join(''))
      .style('left', `${x + 14}px`)
      .style('top', `${y + 14}px`)
      .style('opacity', 1)
      .style('transform', 'translateY(0)');
  }

  private moveTooltip(event: MouseEvent): void {
    if (!this.tooltip || !this.svgNode) return;
    const [x, y] = d3.pointer(event, this.svgNode);
    this.tooltip.style('left', `${x + 14}px`).style('top', `${y + 14}px`);
  }

  private hideTooltip(): void {
    this.tooltip?.style('opacity', 0).style('transform', 'translateY(6px)');
  }
}
