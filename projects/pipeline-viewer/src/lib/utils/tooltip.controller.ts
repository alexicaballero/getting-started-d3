import * as d3 from 'd3';

export class TooltipController {
  private readonly tooltip: d3.Selection<HTMLDivElement, unknown, null, undefined>;
  private readonly svgNode: SVGSVGElement;

  constructor(vizContainer: HTMLElement, svgNode: SVGSVGElement) {
    this.svgNode = svgNode;
    this.tooltip = d3
      .select<HTMLElement, unknown>(vizContainer)
      .append('div')
      .attr('class', 'd3-tooltip')
      .style('opacity', 0);
  }

  show(event: MouseEvent, html: string): void {
    const [x, y] = d3.pointer(event, this.svgNode);
    this.tooltip
      .html(html)
      .style('left', `${x + 14}px`)
      .style('top', `${y + 14}px`)
      .style('opacity', 1)
      .style('transform', 'translateY(0)');
  }

  move(event: MouseEvent): void {
    const [x, y] = d3.pointer(event, this.svgNode);
    this.tooltip.style('left', `${x + 14}px`).style('top', `${y + 14}px`);
  }

  hide(): void {
    this.tooltip.style('opacity', 0).style('transform', 'translateY(6px)');
  }

  destroy(): void {
    this.tooltip.remove();
  }
}
