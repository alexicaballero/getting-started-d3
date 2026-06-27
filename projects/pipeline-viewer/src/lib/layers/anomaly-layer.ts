import * as d3 from 'd3';

import { AnomalyModel } from '../models/anomaly.model';
import { AnomalyType } from '../models/anomalyType.model';
import { PipelineViewerI18n } from '../models/i18n.model';
import { TooltipController } from '../utils/tooltip.controller';
import { ILayer } from './layer.interface';

export class AnomalyLayer implements ILayer<AnomalyModel[]> {
  private layerGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private tooltip?: TooltipController;

  constructor(
    private readonly colorResolver: (type: AnomalyType) => string,
    private readonly onClickCallback?: (anomaly: AnomalyModel) => void,
    private readonly i18n?: PipelineViewerI18n,
  ) {}

  init(
    parentG: d3.Selection<SVGGElement, unknown, null, undefined>,
    vizContainer: HTMLElement,
    svgNode: SVGSVGElement,
  ): void {
    this.layerGroup = parentG.append('g').attr('class', 'layer-anomalies');
    this.tooltip = new TooltipController(vizContainer, svgNode);
  }

  render(
    data: AnomalyModel[],
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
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
            .attr('role', 'img')
            .on('mouseover', (event, d) => {
              d3.select(event.currentTarget as SVGRectElement)
                .attr('stroke', '#111827')
                .attr('stroke-width', 1.2);
              this.tooltip?.show(event as MouseEvent, this.buildTooltipHtml(d));
            })
            .on('mousemove', (event) => {
              this.tooltip?.move(event as MouseEvent);
            })
            .on('mouseout', (event) => {
              d3.select(event.currentTarget as SVGRectElement)
                .attr('stroke', null)
                .attr('stroke-width', 0);
              this.tooltip?.hide();
            })
            .on('click', (_event, d) => {
              this.onClickCallback?.(d);
            }),
        (update) => update,
        (exit) => exit.remove(),
      )
      .attr('x', (d) => xScale(d.distance))
      .attr('y', (d) => yScale(d.angle + d.angleSpan))
      .attr('width', (d) => Math.max(0.5, xScale(d.distance + d.length) - xScale(d.distance)))
      .attr('height', (d) => Math.max(0.5, yScale(d.angle) - yScale(d.angle + d.angleSpan)))
      .attr('fill', (d) => this.colorResolver(d.type))
      .attr('class', (d) => `anomaly ${d.type.toLowerCase()}`)
      .attr('aria-label', (d) => `${d.type} at ${d.distance} m`);
  }

  clear(): void {
    this.layerGroup?.selectAll('*').remove();
  }

  destroy(): void {
    this.tooltip?.destroy();
  }

  private buildTooltipHtml(d: AnomalyModel): string {
    const labels = this.i18n?.tooltipLabels;
    return [
      `<div><strong>${labels?.type ?? 'Type'}:</strong> ${d.type}</div>`,
      `<div><strong>${labels?.distance ?? 'Distance'}:</strong> ${d.distance} m</div>`,
      `<div><strong>${labels?.angle ?? 'Angle'}:</strong> ${d.angle}°</div>`,
      `<div><strong>${labels?.span ?? 'Span'}:</strong> ${d.angleSpan}°</div>`,
      `<div><strong>${labels?.length ?? 'Length'}:</strong> ${d.length} m</div>`,
    ].join('');
  }
}
