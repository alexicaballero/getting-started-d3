import * as d3 from 'd3';

import { AnomalyModel } from '../models/anomaly.model';
import { AnomalyType } from '../models/anomalyType.model';

export class AnomalyLayer {
  private layerGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private tooltip?: d3.Selection<HTMLDivElement, unknown, HTMLElement, unknown>;
  private svgNode?: SVGSVGElement;

  init(
    parentG: d3.Selection<SVGGElement, unknown, null, undefined>,
    vizContainer: HTMLElement,
    svgNode: SVGSVGElement,
  ): void {
    this.svgNode = svgNode;
    this.layerGroup = parentG
      .append('g')
      .attr('class', 'layer-anomalies') as unknown as d3.Selection<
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
    data: AnomalyModel[],
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
    colorResolver: (type: AnomalyType) => string,
  ): void {
    if (!this.layerGroup) return;

    const [xMin, xMax] = xScale.domain();
    const [yMin, yMax] = yScale.domain();

    const filteredData = data.filter((d) => {
      const xEnd = d.distance + d.length;
      const angleEnd = d.angle + d.angleSpan;
      return xEnd >= xMin && d.distance <= xMax && angleEnd >= yMin && d.angle <= yMax;
    });

    this.layerGroup
      .selectAll<SVGRectElement, AnomalyModel>('rect')
      .data(filteredData, (d) => d.id)
      .join(
        (enter) =>
          enter
            .append('rect')
            .on('mouseover', (event, d) => {
              d3.select(event.currentTarget as SVGRectElement)
                .attr('stroke', '#111827')
                .attr('stroke-width', 1.2);
              this.showTooltip(event as MouseEvent, d);
            })
            .on('mousemove', (event) => {
              this.moveTooltip(event as MouseEvent);
            })
            .on('mouseout', (event) => {
              d3.select(event.currentTarget as SVGRectElement)
                .attr('stroke', null)
                .attr('stroke-width', 0);
              this.hideTooltip();
            }),
        (update) => update,
        (exit) => exit.remove(),
      )
      .attr('x', (d) => xScale(d.distance))
      .attr('y', (d) => yScale(d.angle + d.angleSpan))
      .attr('width', (d) => Math.max(0.5, xScale(d.distance + d.length) - xScale(d.distance)))
      .attr('height', (d) => Math.max(0.5, yScale(d.angle) - yScale(d.angle + d.angleSpan)))
      .attr('fill', (d) => colorResolver(d.type))
      .attr('class', (d) => `anomaly ${d.type.toLowerCase()}`);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Clear
  // ─────────────────────────────────────────────────────────────────────────

  clear(): void {
    this.layerGroup?.selectAll('*').remove();
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Tooltip helpers
  // ─────────────────────────────────────────────────────────────────────────

  private showTooltip(event: MouseEvent, d: AnomalyModel): void {
    if (!this.tooltip || !this.svgNode) return;

    const [x, y] = d3.pointer(event, this.svgNode);

    this.tooltip
      .html(
        [
          `<div><strong>Tipo:</strong> ${d.type}</div>`,
          `<div><strong>Distancia:</strong> ${d.distance} m</div>`,
          `<div><strong>Ángulo:</strong> ${d.angle}°</div>`,
          `<div><strong>Span:</strong> ${d.angleSpan}°</div>`,
          `<div><strong>Longitud:</strong> ${d.length} m</div>`,
        ].join(''),
      )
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
