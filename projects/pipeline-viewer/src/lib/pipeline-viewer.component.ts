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
import { ILayer } from './layers/layer.interface';
import { AnomalyModel } from './models/anomaly.model';
import { AnomalyType } from './models/anomalyType.model';
import { PipelineViewerColorConfig, ComponentType } from './models/color-config.model';
import { BoxType, CircumType, LineType, PipelineComponent } from './models/component.model';
import { PipelineViewerI18n } from './models/i18n.model';
import { LegendItem } from './models/legend-item.model';
import { Viewport } from './models/viewport.model';

const MARGIN = { top: 40, right: 30, bottom: 60, left: 60 };

type LegendPosition = 'auto' | 'right' | 'bottom' | 'top' | 'left';
type LegendMode = 'inferred' | 'all';

@Component({
  selector: 'pv-pipeline-viewer',
  imports: [],
  templateUrl: './pipeline-viewer.component.html',
  styleUrl: './pipeline-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PipelineViewerComponent implements OnDestroy {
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

  readonly extraLayers = input<ILayer<unknown>[]>([]);
  readonly colorConfig = input<PipelineViewerColorConfig>({});
  readonly i18n = input<PipelineViewerI18n>({});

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

    return [
      ...anomalyItems,
      ...componentItems,
      ...this.extraLayers().flatMap((l) => l.getLegendItems?.() ?? []),
    ];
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
  // D3 axis group selections — PElement is null since append() preserves parent's PElement
  private xAxisGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private yAxisGroup?: d3.Selection<SVGGElement, unknown, null, undefined>;
  private xAxisLabel?: d3.Selection<SVGTextElement, unknown, null, undefined>;
  private yAxisLabel?: d3.Selection<SVGTextElement, unknown, null, undefined>;

  private readonly clipId = crypto.randomUUID();

  private zoomBehavior?: d3.ZoomBehavior<SVGSVGElement, unknown>;
  private savedTransform: d3.ZoomTransform = d3.zoomIdentity;

  private anomalyLayer!: AnomalyLayer;
  private componentLayer!: ComponentLayer;

  private resizeObserver: ResizeObserver | null = null;
  private initialized = false;

  constructor() {
    afterNextRender(() => {
      this.initialize();
    });

    effect(() => {
      const _anomalies = this.anomalies();
      const _components = this.components();
      if (this.initialized && this.xScale && this.yScale) {
        this.renderAllLayers(this.xScale, this.yScale);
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
    this.anomalyLayer?.destroy?.();
    this.componentLayer?.destroy?.();
    for (const layer of this.extraLayers()) {
      layer.destroy?.();
    }
  }

  private initialize(): void {
    const vizEl: HTMLElement | null = this.el.nativeElement.querySelector('.viz');
    if (!vizEl) return;

    this.anomalyLayer = new AnomalyLayer(
      (type) => this.getAnomalyColor(type),
      (a) => this.anomalyClick.emit(a),
      this.i18n(),
    );
    this.componentLayer = new ComponentLayer(
      (type) => this.getComponentColor(type),
      (c) => this.componentClick.emit(c),
      this.i18n(),
    );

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
      .attr('id', this.clipId)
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
    for (const layer of this.extraLayers()) {
      layer.init(this.chartArea, vizEl, this.svg.node()!);
    }

    this.renderAllLayers(this.xScale, this.yScale);

    this.initZoom();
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

    // Actualizar el clipPath rect sin usar selector con UUID
    const defs = this.svg.select('defs');
    const clipPath = defs.select('clipPath');
    const rect = clipPath.select('rect');
    rect.attr('width', this.chartWidth).attr('height', this.chartHeight);

    this.setupScales();
    if (!this.xScale || !this.yScale) return;

    this.xAxisGroup?.attr('transform', `translate(${MARGIN.left}, ${h - MARGIN.bottom})`);
    this.yAxisGroup?.attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);
    this.updateAxisLabels();
    this.updateAxes(this.xScale, this.yScale);

    this.renderAllLayers(this.xScale, this.yScale);

    this.applyZoomExtents();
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
      .attr('transform', `translate(${MARGIN.left}, ${h - MARGIN.bottom})`);
    this.xAxisGroup.call(
      d3.axisBottom(this.xScale).ticks(10) as unknown as (
        sel: d3.Selection<SVGGElement, unknown, null, undefined>,
      ) => void,
    );

    this.yAxisGroup = this.svg
      .append('g')
      .attr('class', 'y-axis')
      .attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`);
    this.yAxisGroup.call(
      d3.axisLeft(this.yScale).ticks(10) as unknown as (
        sel: d3.Selection<SVGGElement, unknown, null, undefined>,
      ) => void,
    );

    this.xAxisLabel = this.svg
      .append('text')
      .attr('class', 'x-axis-label')
      .attr('text-anchor', 'middle')
      .text(this.xLabel());

    this.yAxisLabel = this.svg
      .append('text')
      .attr('class', 'y-axis-label')
      .attr('text-anchor', 'middle')
      .text(this.yLabel());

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
    this.xAxisGroup?.call(
      d3.axisBottom(xScale).ticks(8) as unknown as (
        sel: d3.Selection<SVGGElement, unknown, null, undefined>,
      ) => void,
    );
    this.yAxisGroup?.call(
      d3.axisLeft(yScale).ticks(8) as unknown as (
        sel: d3.Selection<SVGGElement, unknown, null, undefined>,
      ) => void,
    );
  }

  private createChartArea(): d3.Selection<SVGGElement, unknown, null, undefined> {
    return this.svg!.append('g')
      .attr('class', 'chart-area')
      .attr('clip-path', `url(#${this.clipId})`)
      .attr('transform', `translate(${MARGIN.left}, ${MARGIN.top})`) as unknown as d3.Selection<
      SVGGElement,
      unknown,
      null,
      undefined
    >;
  }

  private initZoom(): void {
    if (!this.svg || !this.xScale || !this.yScale) return;

    this.zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .extent([
        [0, 0],
        [this.chartWidth, this.chartHeight],
      ])
      .scaleExtent([0.05, 1000])
      .on('zoom', (event) => {
        if (!this.xScale || !this.yScale) return;

        this.savedTransform = event.transform;
        const newXScale = event.transform.rescaleX(this.xScale);
        let newYScale = event.transform.rescaleY(this.yScale);

        const [yMin, yMax] = newYScale.domain();
        if (yMin < this.dataExtent.yMin || yMax > this.dataExtent.yMax) {
          newYScale = this.yScale;
        }

        this.updateAxes(newXScale, newYScale);
        this.renderAllLayers(newXScale, newYScale);
      });

    this.applyZoomExtents();
    this.svg.call(this.zoomBehavior);
  }

  private applyZoomExtents(): void {
    if (!this.zoomBehavior || !this.svg || !this.xScale) return;

    const leftPixel = Math.min(0, this.xScale(this.dataExtent.xMin)!);
    const rightPixel = Math.max(this.chartWidth, this.xScale(this.dataExtent.xMax)!);

    this.zoomBehavior.translateExtent([
      [leftPixel, 0],
      [rightPixel, this.chartHeight],
    ]);

    this.svg.call(this.zoomBehavior.transform, this.savedTransform);
  }

  private renderAllLayers(
    xScale: d3.ScaleLinear<number, number>,
    yScale: d3.ScaleLinear<number, number>,
  ): void {
    this.componentLayer.render(this.components(), xScale, yScale, this.chartHeight);
    this.anomalyLayer.render(this.anomalies(), xScale, yScale, this.chartHeight);
    for (const layer of this.extraLayers()) {
      layer.render(null as unknown, xScale, yScale, this.chartHeight);
    }
  }

  private readonly getAnomalyColor = (type: AnomalyType): string =>
    this.colorConfig().anomaly?.[type] ?? anomalyColorScale(type);

  private readonly getComponentColor = (type: ComponentType): string =>
    this.colorConfig().component?.[type] ?? componentColorScale(type);
}
