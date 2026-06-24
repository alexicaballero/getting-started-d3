import { afterNextRender, Component, inject, ElementRef, OnDestroy } from '@angular/core';
import * as d3 from 'd3';

import { Anomaly } from './models/anomaly.model';
import { AnomalyService } from './services/anomaly.service';

// ============================================================================
// Constants
// ============================================================================
const MARGIN = { top: 40, right: 30, bottom: 60, left: 60 };
const FIXED_HEIGHT = 600;

// ============================================================================
// Component
// ============================================================================
@Component({
  selector: 'app-pipeline-viewer',
  imports: [],
  templateUrl: './pipeline-viewer.html',
  styleUrl: './pipeline-viewer.scss',
})
export class PipelineViewer implements OnDestroy {
  // ========================================================================
  // Injected Services
  // ========================================================================
  private readonly anomalyService = inject(AnomalyService);
  private readonly el = inject(ElementRef);

  // ========================================================================
  // Public Properties
  // ========================================================================
  width = 800;
  height = FIXED_HEIGHT;
  chartWidth = this.width - MARGIN.left - MARGIN.right;
  chartHeight = this.height - MARGIN.top - MARGIN.bottom;

  // ========================================================================
  // Private Properties - D3 Elements
  // ========================================================================
  private xScale?: d3.ScaleLinear<number, number, never>;
  private yScale?: d3.ScaleLinear<number, number, never>;
  private svg?: d3.Selection<SVGSVGElement, Anomaly, HTMLElement, unknown>;
  private chartArea?: d3.Selection<SVGGElement, Anomaly, HTMLElement, unknown>;
  private xAxisGroup?: d3.Selection<SVGGElement, unknown, HTMLElement, unknown>;
  private yAxisGroup?: d3.Selection<SVGGElement, unknown, HTMLElement, unknown>;
  private xAxisLabel?: d3.Selection<SVGTextElement, unknown, HTMLElement, unknown>;
  private yAxisLabel?: d3.Selection<SVGTextElement, unknown, HTMLElement, unknown>;
  private tooltip?: d3.Selection<HTMLDivElement, Anomaly, HTMLElement, unknown>;

  // ========================================================================
  // Private Properties - Data & Observers
  // ========================================================================
  private data: Anomaly[] = [];
  private resizeObserver: ResizeObserver | null = null;

  // ========================================================================
  // Constructor
  // ========================================================================
  constructor() {
    afterNextRender(async () => {
      this.data = await this.anomalyService.getAnomalies();
      this.initialize();
      this.setupResizeObserver();
    });
  }

  // ========================================================================
  // Lifecycle Hooks
  // ========================================================================
  ngOnDestroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  // ========================================================================
  // Initialization Methods
  // ========================================================================

  private initialize() {
    const container = d3.select(this.el.nativeElement.querySelector('.viz'));
    const containerNode = container.node() as HTMLElement;

    if (containerNode) {
      this.width = containerNode.clientWidth || 800;
      this.height = FIXED_HEIGHT;
      this.chartWidth = this.width - MARGIN.left - MARGIN.right;
      this.chartHeight = this.height - MARGIN.top - MARGIN.bottom;
    }

    this.svg = container
      .append('svg')
      .attr('width', this.width)
      .attr('height', this.height)
      .style('display', 'block') as any;

    if (!this.svg) return;

    this.svg
      .append('defs')
      .append('clipPath')
      .attr('id', 'clip')
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', this.chartWidth)
      .attr('height', this.chartHeight);

    this.setupScales();

    if (this.xScale && this.yScale) {
      this.setupAxes(this.svg, this.xScale, this.yScale);
      this.chartArea = this.setChartArea(this.svg);
      this.renderData(this.data, this.xScale, this.yScale);
    }

    this.setupTooltip();
    this.setupZoom();
  }

  // ========================================================================
  // Resize & Dimension Handling
  // ========================================================================

  private setupResizeObserver() {
    const container = this.el.nativeElement.querySelector('.viz');
    if (!container) return;

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = Math.floor(entry.contentRect.width);
        if (width > 0) {
          this.onResize(width);
        }
      }
    });

    this.resizeObserver.observe(container);
  }

  private onResize(width: number) {
    const nextWidth = Math.max(1, Math.floor(width));

    if (this.width === nextWidth) return;

    this.width = nextWidth;
    this.height = FIXED_HEIGHT;
    this.chartWidth = this.width - MARGIN.left - MARGIN.right;
    this.chartHeight = this.height - MARGIN.top - MARGIN.bottom;

    if (this.svg) {
      this.updateDimensions();
    }
  }

  private updateDimensions() {
    if (!this.svg || !this.xScale || !this.yScale || !this.xAxisGroup || !this.yAxisGroup) return;

    this.height = FIXED_HEIGHT;
    this.svg.attr('width', this.width).attr('height', this.height);

    this.svg.select('#clip rect').attr('width', this.chartWidth).attr('height', this.chartHeight);

    this.setupScales();

    this.xAxisGroup.attr('transform', `translate(${MARGIN.left}, ${this.height - MARGIN.bottom})`);
    this.yAxisGroup.attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);
    this.updateAxisLabels();

    this.updateAxes(this.xScale, this.yScale);
    this.renderData(this.data, this.xScale, this.yScale);

    this.setupZoom();
  }

  // ========================================================================
  // Scales Setup
  // ========================================================================

  private setupScales() {
    // Definimos el dominio base de X en 50m para que k=1 muestre la vista inicial deseada
    this.xScale = d3.scaleLinear().domain([0, 50]).range([0, this.chartWidth]);

    this.yScale = d3.scaleLinear().domain([0, 360]).range([this.chartHeight, 0]);
  }

  // ========================================================================
  // Axes Setup & Updates
  // ========================================================================

  private setupAxes(
    svg: d3.Selection<SVGSVGElement, any, any, any>,
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
  ) {
    // X axis
    this.xAxisGroup = svg
      .append('g')
      .attr('transform', `translate(${MARGIN.left}, ${this.height - MARGIN.bottom})`);

    const xAxis = d3.axisBottom(xScale).ticks(10);

    this.xAxisGroup.call(xAxis);

    // Y axis
    this.yAxisGroup = svg.append('g').attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);

    const yAxis = d3.axisLeft(yScale).ticks(10);

    this.yAxisGroup.call(yAxis);

    this.xAxisLabel = svg
      .append('text')
      .attr('class', 'x-axis-label')
      .attr('text-anchor', 'middle')
      .text('Distance [m]');

    this.yAxisLabel = svg
      .append('text')
      .attr('class', 'y-axis-label')
      .attr('text-anchor', 'middle')
      .text('Circumference [°]');

    this.updateAxisLabels();
  }

  private updateAxisLabels(): void {
    if (!this.xAxisLabel || !this.yAxisLabel) {
      return;
    }

    this.xAxisLabel.attr('x', MARGIN.left + this.chartWidth / 2).attr('y', this.height - 8);

    this.yAxisLabel.attr(
      'transform',
      `translate(14, ${MARGIN.top + this.chartHeight / 2}) rotate(-90)`,
    );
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

  // ========================================================================
  // Chart Area Setup
  // ========================================================================

  private setChartArea(svg: d3.Selection<SVGSVGElement, any, any, any>) {
    const chartArea = svg
      .append('g')
      .attr('class', 'chart-area')
      .attr('clip-path', 'url(#clip)')
      .attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);

    return chartArea;
  }

  // ========================================================================
  // Data Rendering
  // ========================================================================

  private renderData(
    data: Anomaly[],
    xScale: d3.ScaleLinear<number, number, never>,
    yScale: d3.ScaleLinear<number, number, never>,
  ) {
    if (!this.chartArea) return;
    const [xMin, xMax] = xScale.domain();
    const [yMin, yMax] = yScale.domain();

    const filteredData = data.filter((d: Anomaly) => {
      const start = d.distance;
      const end = d.distance + d.length;
      const angleStart = d.angle;
      const angleEnd = d.angle + d.angleSpan;
      return end >= xMin && start <= xMax && angleEnd >= yMin && angleStart <= yMax;
    });

    this.chartArea
      .selectAll('rect')
      .data(filteredData, (d: any) => d.id)
      .join(
        (enter) =>
          enter
            .append('rect')
            .attr('fill', 'orange')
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
        (update) => update,
        (exit) => exit.remove(),
      )
      .attr('x', (d: Anomaly) => xScale(d.distance))
      .attr('y', (d: Anomaly) => yScale(d.angle + d.angleSpan))
      .attr('width', (d: Anomaly) =>
        Math.max(0.5, xScale(d.distance + d.length) - xScale(d.distance)),
      )
      .attr('height', (d: Anomaly) =>
        Math.max(0.5, yScale(d.angle) - yScale(d.angle + d.angleSpan)),
      )
      .classed('melo', (d: Anomaly) => d.type === 'MELO')
      .classed('pitting', (d: Anomaly) => d.type === 'PITTING')
      .classed('rush', (d: Anomaly) => d.type === 'RUSH');
  }

  // ========================================================================
  // Zoom Interaction
  // ========================================================================

  private setupZoom() {
    if (!this.svg || !this.xScale || !this.yScale) return;

    this.svg.on('.zoom', null);

    const zoom = d3
      .zoom<SVGSVGElement, any>()
      .extent([
        [0, 0],
        [this.chartWidth, this.chartHeight],
      ])
      .scaleExtent([0.05, 1000])
      .translateExtent([
        [0, 0],
        [this.chartWidth * 20, this.chartHeight],
      ])
      .on('zoom', (event) => {
        if (!this.chartArea || !this.xScale || !this.yScale) return;

        const { transform } = event;
        const newXScale = transform.rescaleX(this.xScale);
        let newYScale = transform.rescaleY(this.yScale);

        // Restringir el dominio de Y para que nunca sea menor a 0 ni mayor a 360
        const [yMin, yMax] = newYScale.domain();
        if (yMin < 0 || yMax > 360) {
          newYScale = this.yScale;
        }

        this.updateAxes(newXScale, newYScale);
        this.renderData(this.data, newXScale, newYScale);
      });

    this.svg.call(zoom as any);
  }

  // ========================================================================
  // Tooltip Management
  // ========================================================================

  private setupTooltip() {
    const selector = this.el.nativeElement.querySelector('.viz');
    if (!selector) return;

    const container = d3.select(selector);
    this.tooltip = container.append('div').attr('class', 'd3-tooltip').style('opacity', 0) as any;
  }

  private showTooltip(event: MouseEvent, d: Anomaly): void {
    if (!this.tooltip || !this.svg) return;

    const node = this.svg.node();
    if (!node) return;

    const [x, y] = d3.pointer(event, node);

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

    const node = this.svg.node();
    if (!node) return;

    const [x, y] = d3.pointer(event, node);

    this.tooltip.style('left', `${x + 14}px`).style('top', `${y + 14}px`);
  }

  private hideTooltip(): void {
    if (!this.tooltip) return;

    this.tooltip.style('opacity', 0).style('transform', 'translateY(6px)');
  }
}
