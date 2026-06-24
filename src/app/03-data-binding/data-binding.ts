import { afterNextRender, Component } from '@angular/core';
import * as d3 from 'd3';

@Component({
  selector: 'app-data-binding',
  imports: [],
  templateUrl: './data-binding.html',
  styles: ``,
})
export class DataBinding {
  constructor() {
    afterNextRender(() => {
      this.initialize();
    });
  }

  initialize() {
    const container = d3.select('.viz');
    const data = [
      { name: 'Alexi', age: 20 },
      { name: 'Yeimy', age: 30 },
      { name: 'Esteban', age: 40 },
      { name: 'Angie', age: 50 },
    ];

    container
      .selectAll('div')
      .data(data)
      .enter()
      .append('div')
      .text((d) => `${d.name} is ${d.age} years old.`);
  }
}
