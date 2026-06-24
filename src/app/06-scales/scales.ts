import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-scales',
  imports: [],
  templateUrl: './scales.html',
  styles: ``,
})
export class Scales {
  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');

    const linearScale = d3.scaleLinear().domain([0, 100]).range([0, 500]);

    const value = linearScale(80); // Maps 50 to 250
    container.append('div').text(`Linear Scale Value: ${value}`);

    const ordinalScale = d3.scaleOrdinal().domain(['A', 'B', 'C']).range(['red', 'green', 'blue']);

    const color = ordinalScale('C'); // Maps 'B' to 'green'
    container.append('div').text(`Ordinal Scale Color: ${color}`);

    const timeScale = d3
      .scaleTime()
      .domain([new Date(2020, 0, 1), new Date(2020, 12, 31)])
      .range([0, 365]);

    const dateValue = timeScale(new Date(2020, 6, 1)); // Maps July 1, 2020 to a value in the range
    container.append('div').text(`Time Scale Value: ${dateValue}`);

    const colorScale = d3.scaleSequential(d3.interpolateViridis).domain([0, 100]);
    const colorValue = colorScale(50); // Maps 50 to a color in the Viridis scale
    container.append('div').text(`Sequential Color Scale Value: ${colorValue}`);

    container
      .append('div')
      .style('background-color', colorValue)
      .style('width', '100px')
      .style('height', '20px')
      .text(`colorValue: ${colorValue}`);
  }
}
