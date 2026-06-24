import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

const WIDTH = 800;
const HEIGHT = 300;
const MARGIN = { top: 10, right: 30, bottom: 30, left: 30 };
type Anomaly = {
  distance: number;
  angle: number;
  angleSpan: number;
  length: number;
  type: string;
};

@Component({
  selector: 'app-zooming',
  imports: [],
  templateUrl: './zooming.html',
  styles: ``,
})
export class Zooming {
  xScale?: d3.ScaleLinear<number, number, never>;
  yScale?: d3.ScaleLinear<number, number, never>;
  originalXScale?: d3.ScaleLinear<number, number, never>;
  originalYScale?: d3.ScaleLinear<number, number, never>;
  svg?: d3.Selection<SVGSVGElement, unknown, HTMLElement, any>;
  chartArea?: d3.Selection<SVGGElement, unknown, HTMLElement, any>;

  data: Anomaly[] = this.generateRandomData();
  clipPath?: d3.Selection<SVGRectElement, unknown, HTMLElement, any>;
  xAxisGroup: any;
  yAxisGroup: any;
  tooltip?: d3.Selection<HTMLDivElement, unknown, HTMLElement, any>;

  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');

    this.svg = container.append('svg').attr('width', WIDTH).attr('height', HEIGHT);

    this.svg
      .append('defs')
      .append('clipPath')
      .attr('id', 'clip')
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', WIDTH - MARGIN.left - MARGIN.right)
      .attr('height', HEIGHT - MARGIN.top - MARGIN.bottom);

    this.xScale = d3
      .scaleLinear()
      .domain([0, 1000])
      .range([0, WIDTH - MARGIN.right - MARGIN.left]);

    this.yScale = d3
      .scaleLinear()
      .domain([0, 360])
      .range([HEIGHT - MARGIN.bottom - MARGIN.top, MARGIN.top]);

    this.originalXScale = this.xScale.copy();
    this.originalYScale = this.yScale.copy();

    this.setupAxes(this.svg, this.xScale, this.yScale);
    this.chartArea = this.setChartArea(this.svg);

    this.setupTooltip();

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 10])
      .translateExtent([
        [0, 0],
        [WIDTH, HEIGHT],
      ])
      .on('zoom', (event) => {
        if (!this.chartArea || !this.xScale || !this.yScale) return;

        const newXScale = event.transform.rescaleX(this.xScale);
        const newYScale = event.transform.rescaleY(this.yScale);

        this.updateAxes(newXScale, newYScale);
        this.renderData(this.data, newXScale, newYScale);
      });

    this.svg.call(zoom as any);

    this.renderData(this.data, this.xScale, this.yScale);
  }

  renderData(
    data: Anomaly[],
    xScale: d3.ScaleLinear<number, number, never>,
    yScale: d3.ScaleLinear<number, number, never>,
  ) {
    if (!this.chartArea) return;

    this.chartArea
      .selectAll('rect')
      .data(data)
      .join(
        (enter) =>
          enter
            .append('rect')
            .attr('fill', 'orange')
            .attr('width', (d: Anomaly) => this.originalXScale!(d.length))
            .attr(
              'height',
              (d: Anomaly) =>
                this.originalYScale!(d.angle) - this.originalYScale!(d.angle + d.angleSpan),
            )
            .attr('x', (d: Anomaly) => xScale(d.distance))
            .attr('y', (d: Anomaly) => yScale(d.angle))
            .classed('melo', (d: Anomaly) => d.type === 'MELO')
            .classed('corr', (d: Anomaly) => d.type === 'CORR')
            .on('mouseover', (event, d) => {
              d3.select(event.currentTarget as SVGRectElement)
                .attr('stroke', '#111827')
                .attr('stroke-width', 1.2);
              this.showTooltip(event as MouseEvent, d);
            })
            .on('mousemove', (event) => {
              this.moveTooltip(event as MouseEvent);
            })
            .on('mouseout', (event, d) => {
              d3.select(event.currentTarget as SVGRectElement)
                .attr('stroke', null)
                .attr('stroke-width', 0);

              this.hideTooltip();
            }),
        (update) =>
          update
            .attr('width', (d: any) => this.originalXScale!(d.length))
            .attr(
              'height',
              (d: any) =>
                this.originalYScale!(d.angle) - this.originalYScale!(d.angle + d.angleSpan),
            )
            .attr('x', (d: any) => xScale(d.distance))
            .attr('y', (d: any) => yScale(d.angle)),
        (exit) => exit.remove(),
      );
  }

  private setupAxes(
    svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, any>,
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
  ) {
    // X axis
    this.xAxisGroup = svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left}, ${HEIGHT - MARGIN.bottom})`);

    const xAxis = d3.axisBottom(xScale).ticks(10);

    this.xAxisGroup.call(xAxis);

    // Y axis
    this.yAxisGroup = svg.append('g').attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);

    const yAxis = d3.axisLeft(yScale).ticks(10);

    this.yAxisGroup.call(yAxis);
  }

  private updateAxes(
    xScale: d3.ScaleLinear<number, number, never>,
    yScale: d3.ScaleLinear<number, number, never>,
  ): void {
    if (!this.xAxisGroup || !this.yAxisGroup) {
      return;
    }

    this.xAxisGroup.call(d3.axisBottom(xScale).ticks(8));
    this.yAxisGroup.call(d3.axisLeft(yScale).ticks(8));
  }

  private setChartArea(svg: d3.Selection<SVGSVGElement, unknown, HTMLElement, any>) {
    const chartArea = svg
      .append('g')
      .attr('class', 'chart-area')
      .attr('clip-path', 'url(#clip)')
      .attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);

    return chartArea;
  }

  private setupTooltip() {
    const container = d3.select('.viz');
    if (container.empty()) return;

    this.tooltip = container.append('div').attr('class', 'd3-tooltip').style('opacity', 0);
  }

  private generateRandomData(): Anomaly[] {
    const pointCount = this.randomIntBetween(40, 120);

    return Array.from({ length: pointCount }, () => {
      const angleSpan = this.randomIntBetween(2, 20);
      const angle = this.randomInt(360 - angleSpan);

      return {
        distance: this.randomInt(1000),
        angle,
        angleSpan,
        length: this.randomIntBetween(5, 80),
        type: this.randomType(),
      };
    });
  }

  private randomInt(maxInclusive: number): number {
    return Math.floor(Math.random() * (maxInclusive + 1));
  }

  private randomIntBetween(minInclusive: number, maxInclusive: number): number {
    return minInclusive + this.randomInt(maxInclusive - minInclusive);
  }

  private randomType(): string {
    const roll = Math.random();

    if (roll < 0.12) return 'CORR';
    if (roll < 0.28) return 'MELO';

    return '';
  }

  private showTooltip(event: MouseEvent, d: Anomaly): void {
    if (!this.tooltip || !this.svg) return;

    const [x, y] = d3.pointer(event, this.svg.node());

    this.tooltip
      .html(
        [
          `<div><strong>Tipo:</strong> ${d.type || 'N/A'}</div>`,
          `<div><strong>Distancia:</strong> ${d.distance}</div>`,
          `<div><strong>Ángulo:</strong> ${d.angle}°</div>`,
          `<div><strong>Span:</strong> ${d.angleSpan}°</div>`,
          `<div><strong>Longitud:</strong> ${d.length}</div>`,
        ].join(''),
      )
      .style('left', `${x + 14}px`)
      .style('top', `${y + 14}px`)
      .style('opacity', 1)
      .style('transform', 'translateY(0)');
  }

  private moveTooltip(event: MouseEvent): void {
    if (!this.tooltip || !this.svg) return;

    const [x, y] = d3.pointer(event, this.svg.node());

    this.tooltip.style('left', `${x + 14}px`).style('top', `${y + 14}px`);
  }

  private hideTooltip(): void {
    if (!this.tooltip) return;

    this.tooltip.style('opacity', 0).style('transform', 'translateY(6px)');
  }
}
