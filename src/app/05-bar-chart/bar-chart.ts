import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-bar-chart',
  imports: [],
  templateUrl: './bar-chart.html',
  styles: ``,
})
export class BarChart {
  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');
    const data = [
      { name: 'Alexi', age: 100 },
      { name: 'Yeimy', age: 140 },
      { name: 'Esteban', age: 40 },
      { name: 'Angie', age: 70 },
    ];

    const svg = container
      .append('svg')
      .attr('width', 700)
      .attr('height', 500)
      .style('background-color', 'lightblue');

    svg
      .selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('fill', 'orange')
      .attr('x', 10)
      .attr('y', (d, i) => i * 60)
      .attr('width', (d) => d.age)
      .attr('height', 50);

    svg
      .selectAll('text')
      .data(data)
      .enter()
      .append('text')
      .attr('x', (d) => d.age + 20)
      .attr('y', (d, i) => i * 60 + 30)
      .text((d) => d.age);
  }
}
