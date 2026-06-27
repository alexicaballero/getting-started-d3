import * as d3 from 'd3';

import { LegendItem } from '../models/legend-item.model';

export interface ILayer<TData = unknown> {
  init(
    parentG: d3.Selection<SVGGElement, unknown, null, undefined>,
    vizContainer: HTMLElement,
    svgNode: SVGSVGElement,
  ): void;

  render(
    data: TData,
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
  ): void;

  clear(): void;
  destroy?(): void;
  getLegendItems?(): LegendItem[];
}
