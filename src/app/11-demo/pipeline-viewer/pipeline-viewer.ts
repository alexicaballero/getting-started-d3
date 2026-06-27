import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  ViewEncapsulation,
} from '@angular/core';
import * as d3 from 'd3';

import {
  anomalyColorScale,
  anomalyLabels,
  anomalyTypes,
  boxTypes,
  componentColorScale,
  componentLabels,
  circumTypes,
  lineTypes,
} from './config/color-scales';
import { AnomalyLayer } from './layers/anomaly-layer';
import { ComponentLayer } from './layers/component-layer';
import { AnomalyModel } from './models/anomaly.model';
import { AnomalyType } from './models/anomalyType.model';
import { BoxType, CircumType, LineType, PipelineComponent } from './models/component.model';
import { Viewport } from './models/viewport.model';

const MARGIN = { top: 40, right: 30, bottom: 60, left: 60 };

type ComponentType = LineType | CircumType | BoxType;
type LegendPosition = 'auto' | 'right' | 'bottom' | 'top' | 'left';
type LegendMode = 'inferred' | 'all';

type LegendItem = {
  key: string;
  label: string;
  color: string;
  group: 'Anomalies' | 'Components';
  symbol: 'line' | 'box';
  dashed?: boolean;
  softFill?: boolean;
};

@Component({
  selector: 'app-pipeline-viewer',
  imports: [],
  templateUrl: './pipeline-viewer.html',
  styleUrl: './pipeline-viewer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PipelineViewer implements OnDestroy {
  readonly anomalies = input<AnomalyModel[]>([]);
  readonly components = input<PipelineComponent[]>([]);
  readonly height = input<number>(600);
  readonly width = input<number | '100%'>('100%');
  readonly xDomain = input<[number, number] | undefined>(undefined);
  readonly initialWindow = input<number | undefined>(undefined);
  readonly xLabel = input<string>('Distance [m]');
  readonly yLabel = input<string>('Circumference [deg]');

  readonly showLegend = input<boolean>(true);
  readonly legendPosition = input<LegendPosition>('auto');
  readonly legendMode = input<LegendMode>('inferred');

  readonly vizWidthStyle = computed(() => {
    const w = this.width();
    return w === '100%' ? '100%' : `${w}px`;
  });

  readonly legendItems = computed<LegendItem[]>(() => {
    const mode = this.legendMode();

    const visibleAnomalyTypes =
      mode === 'all'
        ? anomalyTypes
        : anomalyTypes.filter((type) => this.anomalies().some((item) => item.type === type));

    const visibleComponentTypes =
      mode === 'all'
        ? [...lineTypes, ...circumTypes, ...boxTypes]
        : [...lineTypes, ...circumTypes, ...boxTypes].filter((type) =>
            this.components().some((item) => item.type === type),
          );

    const anomalyItems: LegendItem[] = visibleAnomalyTypes.map((type) => ({
      key: `anomaly-${type}`,
      label: anomalyLabels[type],
      color: this.getAnomalyColor(type),
      group: 'Anomalies',
      symbol: 'box',
    }));

    const componentItems: LegendItem[] = visibleComponentTypes.map((type) => ({
      key: `component-${type}`,
      label: componentLabels[type],
      color: this.getComponentColor(type),
      group: 'Components',
      symbol: lineTypes.includes(type as LineType) ? 'line' : 'box',
      dashed: type === 'seam',
      softFill: circumTypes.includes(type as CircumType),
    }));

    return [...anomalyItems, ...componentItems];
  });

  readonly anomalyClick = output<AnomalyModel>();
  readonly componentClick = output<PipelineComponent>();

  private readonly el = inject(ElementRef);

  private containerWidth = 800;
  private chartWidth = 0;
  private chartHeight = 0;
  private dataExtent: Viewport = { xMin: 0, xMax: 50, yMin: 0, yMax: 360 };

  private xScale?: d3.ScaleLinear<number, number>;
  private yScale?: d3.ScaleLinear<number, number>;
  private svg?: d3.Selection<SVGSVGElement, unknown, null, undefined>;
  private chartArea?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private xAxisGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private yAxisGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private xAxisLabel?: d3.Selection<SVGTextElement, unknown, null, undefined>;
  private yAxisLabel?: d3.Selection<SVGTextElement, unknown, null, undefined>;

  private readonly anomalyLayer = new AnomalyLayer();
  private readonly componentLayer = new ComponentLayer();

  private resizeObserver: ResizeObserver | null = null;
  private initialized = false;

  constructor() {
    afterNextRender(() => {
      this.initialize();
    });

    effect(() => {
      const anomalies = this.anomalies();
      const components = this.components();
      if (this.initialized && this.xScale && this.yScale) {
        this.componentLayer.render(
          components,
          this.xScale,
          this.yScale,
          this.chartHeight,
          this.getComponentColor,
        );
        this.anomalyLayer.render(anomalies, this.xScale, this.yScale, this.getAnomalyColor);
      }
    });

    effect(() => {
      const x = this.xLabel();
      const y = this.yLabel();
      if (this.initialized) {
        this.xAxisLabel?.text(x);
        this.yAxisLabel?.text(y);
      }
    });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private initialize(): void {
    const vizEl: HTMLElement | null = this.el.nativeElement.querySelector('.viz');
    if (!vizEl) return;

    const container = d3.select<HTMLElement, unknown>(vizEl);
    const w = this.width();
    this.containerWidth = w === '100%' ? vizEl.clientWidth || 800 : w;
    const h = this.height();
    this.chartWidth = this.containerWidth - MARGIN.left - MARGIN.right;
    this.chartHeight = h - MARGIN.top - MARGIN.bottom;

    this.svg = container
      .append('svg')
      .attr('width', this.containerWidth)
      .attr('height', h)
      .style('display', 'block') as unknown as d3.Selection<
      SVGSVGElement,
      unknown,
      null,
      undefined
    >;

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

    if (!this.xScale || !this.yScale) return;

    this.setupAxes();
    this.chartArea = this.createChartArea();

    this.componentLayer.init(this.chartArea, vizEl, this.svg.node()!);
    this.anomalyLayer.init(this.chartArea, vizEl, this.svg.node()!);

    this.componentLayer.render(
      this.components(),
      this.xScale,
      this.yScale,
      this.chartHeight,
      this.getComponentColor,
    );
    this.anomalyLayer.render(this.anomalies(), this.xScale, this.yScale, this.getAnomalyColor);

    this.setupZoom();
    this.setupResizeObserver(vizEl);
    this.initialized = true;
  }

  private setupResizeObserver(container: HTMLElement): void {
    if (this.width() !== '100%') return;

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = Math.floor(entry.contentRect.width);
        if (width > 0) this.onResize(width);
      }
    });
    this.resizeObserver.observe(container);
  }

  private onResize(width: number): void {
    if (this.containerWidth === width) return;
    this.containerWidth = width;

    const h = this.height();
    this.chartWidth = this.containerWidth - MARGIN.left - MARGIN.right;
    this.chartHeight = h - MARGIN.top - MARGIN.bottom;

    if (this.svg) this.updateDimensions();
  }

  private updateDimensions(): void {
    if (!this.svg || !this.xScale || !this.yScale) return;

    const h = this.height();
    this.svg.attr('width', this.containerWidth).attr('height', h);
    this.svg.select('#clip rect').attr('width', this.chartWidth).attr('height', this.chartHeight);

    this.setupScales();
    if (!this.xScale || !this.yScale) return;

    this.xAxisGroup?.attr('transform', `translate(${MARGIN.left}, ${h - MARGIN.bottom})`);
    this.yAxisGroup?.attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);
    this.updateAxisLabels();
    this.updateAxes(this.xScale, this.yScale);

    this.componentLayer.render(
      this.components(),
      this.xScale,
      this.yScale,
      this.chartHeight,
      this.getComponentColor,
    );
    this.anomalyLayer.render(this.anomalies(), this.xScale, this.yScale, this.getAnomalyColor);

    this.setupZoom();
  }

  private setupScales(): void {
    const extent = this.computeDataExtent();
    this.dataExtent = extent;

    const explicit = this.xDomain();
    let domainX: [number, number];
    if (explicit) {
      domainX = explicit;
    } else {
      const window = this.initialWindow();
      domainX =
        window != null && window > 0
          ? [extent.xMin, extent.xMin + window]
          : [extent.xMin, extent.xMax];
    }

    this.xScale = d3.scaleLinear().domain(domainX).range([0, this.chartWidth]);
    this.yScale = d3.scaleLinear().domain([extent.yMin, extent.yMax]).range([this.chartHeight, 0]);
  }

  private computeDataExtent(): Viewport {
    const xs: number[] = [];

    for (const component of this.components()) {
      xs.push(component.distance);
      if ('length' in component) {
        xs.push(component.distance + component.length);
      }
    }

    for (const anomaly of this.anomalies()) {
      xs.push(anomaly.distance, anomaly.distance + anomaly.length);
    }

    const [xMin = 0, xMax = xMin + 50] = d3.extent(xs);
    return { xMin, xMax: xMax > xMin ? xMax : xMin + 50, yMin: 0, yMax: 360 };
  }

  private setupAxes(): void {
    if (!this.svg || !this.xScale || !this.yScale) return;

    const h = this.height();

    this.xAxisGroup = this.svg
      .append('g')
      .attr('class', 'x-axis')
      .attr(
        'transform',
        `translate(${MARGIN.left}, ${h - MARGIN.bottom})`,
      ) as unknown as d3.Selection<SVGGElement, unknown, null, undefined>;
    (this.xAxisGroup as any).call(d3.axisBottom(this.xScale).ticks(10));

    this.yAxisGroup = this.svg
      .append('g')
      .attr('class', 'y-axis')
      .attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`) as unknown as d3.Selection<
      SVGGElement,
      unknown,
      null,
      undefined
    >;
    (this.yAxisGroup as any).call(d3.axisLeft(this.yScale).ticks(10));

    this.xAxisLabel = this.svg
      .append('text')
      .attr('class', 'x-axis-label')
      .attr('text-anchor', 'middle')
      .text(this.xLabel()) as unknown as d3.Selection<SVGTextElement, unknown, null, undefined>;

    this.yAxisLabel = this.svg
      .append('text')
      .attr('class', 'y-axis-label')
      .attr('text-anchor', 'middle')
      .text(this.yLabel()) as unknown as d3.Selection<SVGTextElement, unknown, null, undefined>;

    this.updateAxisLabels();
  }

  private updateAxisLabels(): void {
    const h = this.height();
    this.xAxisLabel?.attr('x', MARGIN.left + this.chartWidth / 2).attr('y', h - 8);
    this.yAxisLabel?.attr(
      'transform',
      `translate(14, ${MARGIN.top + this.chartHeight / 2}) rotate(-90)`,
    );
  }

  private updateAxes(
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
  ): void {
    (this.xAxisGroup as any)?.call(d3.axisBottom(xScale).ticks(8));
    (this.yAxisGroup as any)?.call(d3.axisLeft(yScale).ticks(8));
  }

  private createChartArea(): d3.Selection<SVGGElement, unknown, null, undefined> {
    return this.svg!.append('g')
      .attr('class', 'chart-area')
      .attr('clip-path', 'url(#clip)')
      .attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`) as unknown as d3.Selection<
      SVGGElement,
      unknown,
      null,
      undefined
    >;
  }

  private setupZoom(): void {
    if (!this.svg || !this.xScale || !this.yScale) return;

    this.svg.on('.zoom', null);

    const leftPixel = Math.min(0, this.xScale(this.dataExtent.xMin)!);
    const rightPixel = Math.max(this.chartWidth, this.xScale(this.dataExtent.xMax)!);

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [this.chartWidth, this.chartHeight],
      ])
      .scaleExtent([0.05, 1000])
      .translateExtent([
        [leftPixel, 0],
        [rightPixel, this.chartHeight],
      ])
      .on('zoom', (event) => {
        if (!this.xScale || !this.yScale) return;

        const { transform } = event;
        const newXScale = transform.rescaleX(this.xScale);
        let newYScale = transform.rescaleY(this.yScale);

        const [yMin, yMax] = newYScale.domain();
        if (yMin < this.dataExtent.yMin || yMax > this.dataExtent.yMax) {
          newYScale = this.yScale;
        }

        this.updateAxes(newXScale, newYScale);
        this.componentLayer.render(
          this.components(),
          newXScale,
          newYScale,
          this.chartHeight,
          this.getComponentColor,
        );
        this.anomalyLayer.render(this.anomalies(), newXScale, newYScale, this.getAnomalyColor);
      });

    this.svg.call(zoom as any);
  }

  private readonly getAnomalyColor = (type: AnomalyType): string => anomalyColorScale(type);

  private readonly getComponentColor = (type: ComponentType): string => componentColorScale(type);
}
