import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-basics',
  imports: [],
  templateUrl: './basics.html',
  styles: ``,
})
export class Basics {
  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');
    container
      .append('div')
      .attr('class', 'd3-container')
      .style('width', '500px')
      .style('height', '500px')
      .style('background-color', 'lightblue')
      .text('Hello, D3.js!');

    container.append('p').text('This is a simple D3.js example.');
  }
}
