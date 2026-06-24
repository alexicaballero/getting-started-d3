import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

const WIDTH = 800;
const HEIGHT = 300;
const MARGIN = { top: 10, right: 30, bottom: 30, left: 30 };
type DataPoint = {
  distance: number;
  angle: number;
  angleSpan: number;
  length: number;
  type: string;
};

@Component({
  selector: 'app-updates',
  imports: [],
  templateUrl: './updates.html',
  styles: ``,
})
export class Updates {
  xScale?: d3.ScaleLinear<number, number, never>;
  yScale?: d3.ScaleLinear<number, number, never>;
  originalXScale?: d3.ScaleLinear<number, number, never>;
  originalYScale?: d3.ScaleLinear<number, number, never>;
  svg?: d3.Selection<SVGSVGElement, unknown, HTMLElement, any>;
  chartArea?: d3.Selection<SVGGElement, unknown, HTMLElement, any>;

  data: DataPoint[] = this.generateRandomData();
  clipPath?: d3.Selection<SVGRectElement, unknown, HTMLElement, any>;
  xAxisGroup: any;
  yAxisGroup: any;

  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');

    this.svg = container
      .append('svg')
      .attr('width', WIDTH)
      .attr('height', HEIGHT)
      .style('background', 'lightgray');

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

    this.renderData(this.data, this.xScale, this.yScale);
  }

  renderData(
    data: any,
    xScale: d3.ScaleLinear<number, number, never>,
    yScale: d3.ScaleLinear<number, number, never>,
  ) {
    console.log('Rendering data:', data);
    console.log('this.chartArea:', this.chartArea);
    if (!this.chartArea) return;

    // this.chartArea
    //   .selectAll('circle')
    //   .data(data)
    //   .enter()
    //   .append('circle')
    //   .attr('fill', 'orange')
    //   .attr('r', 5)
    //   .attr('cx', (d: any) => xScale(d.x))
    //   .attr('cy', (d: any) => yScale(d.y));

    this.chartArea
      .selectAll('rect')
      .data(data)
      .join(
        (enter) =>
          enter
            .append('rect')
            .attr('fill', 'orange')
            .attr('width', (d: any) => this.originalXScale!(d.length))
            .attr(
              'height',
              (d: any) =>
                this.originalYScale!(d.angle) - this.originalYScale!(d.angle + d.angleSpan),
            )
            .attr('x', (d: any) => xScale(d.distance))
            .attr('y', (d: any) => yScale(d.angle))
            .classed('melo', (d: any) => d.type === 'MELO')
            .classed('corr', (d: any) => d.type === 'CORR'),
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

  updateData() {
    this.data = this.generateRandomData();

    if (!this.xScale || !this.yScale) return;

    console.log('Updating data...');
    console.log('dataLength:', this.data.length);
    this.renderData(this.data, this.xScale, this.yScale);
  }

  private generateRandomData(): DataPoint[] {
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
}
