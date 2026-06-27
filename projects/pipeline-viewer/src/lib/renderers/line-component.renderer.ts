import * as d3 from 'd3';

import { LineComponent } from '../models/component.model';
import { IComponentRenderer } from './component-renderer.interface';

export class LineComponentRenderer implements IComponentRenderer<LineComponent> {
  render(
    layer: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: LineComponent[],
    xScale: d3.ScaleLinear<number, number>,
    _yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
    colorResolver: (type: LineComponent['type']) => string,
  ): void {
    const group = layer
      .selectAll<SVGGElement, null>('g.components-line')
      .data([null])
      .join('g')
      .attr('class', 'components-line');

    group
      .selectAll<SVGLineElement, LineComponent>('line')
      .data(data, (d) => d.id)
      .join('line')
      .attr('x1', (d) => xScale(d.distance))
      .attr('x2', (d) => xScale(d.distance))
      .attr('y1', 0)
      .attr('y2', chartHeight)
      .attr('stroke', (d) => colorResolver(d.type))
      .attr('class', (d) => `component line ${d.type}`);
  }
}
