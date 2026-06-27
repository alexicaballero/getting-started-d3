import * as d3 from 'd3';

import { CircumferenceComponent } from '../models/component.model';
import { IComponentRenderer } from './component-renderer.interface';

export class CircumferenceComponentRenderer implements IComponentRenderer<CircumferenceComponent> {
  render(
    layer: d3.Selection<SVGGElement, unknown, null, undefined>,
    data: CircumferenceComponent[],
    xScale: d3.ScaleLinear<number, number>,
    _yScale: d3.ScaleLinear<number, number>,
    chartHeight: number,
    colorResolver: (type: CircumferenceComponent['type']) => string,
  ): void {
    const group = layer
      .selectAll<SVGGElement, null>('g.components-circumference')
      .data([null])
      .join('g')
      .attr('class', 'components-circumference');

    group
      .selectAll<SVGRectElement, CircumferenceComponent>('rect')
      .data(data, (d) => d.id)
      .join('rect')
      .attr('x', (d) => xScale(d.distance))
      .attr('y', 0)
      .attr('width', (d) => Math.max(0.5, xScale(d.distance + d.length) - xScale(d.distance)))
      .attr('height', chartHeight)
      .attr('opacity', 0.4)
      .attr('fill', (d) => colorResolver(d.type))
      .attr('class', (d) => `component circumference ${d.type}`);
  }
}
