import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-create-svg',
  imports: [],
  templateUrl: './create-svg.html',
  styles: ``,
})
export class CreateSvg {
  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');
    const data = [
      { name: 'Alexi', age: 20 },
      { name: 'Yeimy', age: 62 },
      { name: 'Esteban', age: 40 },
      { name: 'Angie', age: 50 },
    ];

    const svg = container
      .append('svg')
      .attr('width', 700)
      .attr('height', 500)
      .style('background-color', 'lightblue');

    svg
      .selectAll('circle')
      .data(data)
      .enter()
      .append('circle')
      .attr('fill', 'orange')
      .attr('cx', (d, i) => (i + 1) * 150)
      .attr('cy', 250)
      .attr('r', (d) => d.age);
  }
}
