import * as d3 from 'd3';

import { PipelineComponent } from '../models/component.model';

export interface IComponentRenderer<T extends PipelineComponent> {
  render(
    layer: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: T[],
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
    colorResolver: (type: T['type']) => string,
  ): void;
}
