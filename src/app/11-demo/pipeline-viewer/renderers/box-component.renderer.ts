import * as d3 from 'd3';

import { BoxComponent } from '../models/component.model';
import { IComponentRenderer } from './component-renderer.interface';

export class BoxComponentRenderer implements IComponentRenderer<BoxComponent> {
  render(
    layer: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: BoxComponent[],
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
    _chartHeight: number,
    colorResolver: (type: BoxComponent['type']) => string,
  ): void {
    const group = layer
      .selectAll<SVGGElement, null>('g.components-box')
      .data([null])
      .join('g')
      .attr('class', 'components-box');

    group
      .selectAll<SVGRectElement, BoxComponent>('rect')
      .data(data, (d) => d.id)
      .join('rect')
      .attr('x', (d) => xScale(d.distance))
      .attr('y', (d) => yScale(d.angle + d.angleSpan))
      .attr('width', (d) => Math.max(0.5, xScale(d.distance + d.length) - xScale(d.distance)))
      .attr('height', (d) => Math.max(0.5, yScale(d.angle) - yScale(d.angle + d.angleSpan)))
      .attr('fill', (d) => colorResolver(d.type))
      .attr('class', (d) => `component box ${d.type}`);
  }
}
