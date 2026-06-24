import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-axes',
  imports: [],
  templateUrl: './axes.html',
  styles: ``,
})
export class Axes {
  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');

    const svg = container
      .append('svg')
      .attr('width', 700)
      .attr('height', 500)
      .style('background-color', 'lightgrey');

    const margin = { top: 50, right: 50, bottom: 50, left: 50 };
    const chartWidth = 700 - margin.left - margin.right;
    const chartHeight = 500 - margin.top - margin.bottom;

    const xScale = d3.scaleLinear().domain([0, 1000]).range([0, chartWidth]);

    const yScale = d3.scaleLinear().domain([0, 360]).range([chartHeight, 0]);

    const chartArea = svg
      .append('g')
      .attr('class', 'chart-area')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const xAxisGroup = svg
      .append('g')
      .attr('class', 'x-axis-group')
      .attr('transform', `translate(${margin.left}, ${margin.top + chartHeight})`);

    const yAxisGroup = svg
      .append('g')
      .attr('class', 'y-axis-group')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const yAxis = d3.axisLeft(yScale);

    const xAxis = d3.axisBottom(xScale);

    xAxisGroup.call(xAxis);
    yAxisGroup.call(yAxis);
  }
}
