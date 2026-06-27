import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'svg',
    loadComponent: () => import('./01-svg/svg').then((m) => m.Svg),
  },
  {
    path: 'basics',
    loadComponent: () => import('./02-basics/basics').then((m) => m.Basics),
  },
  {
    path: 'data-binding',
    loadComponent: () => import('./03-data-binding/data-binding').then((m) => m.DataBinding),
  },
  {
    path: 'create-svg',
    loadComponent: () => import('./04-create-svg/create-svg').then((m) => m.CreateSvg),
  },
  {
    path: 'bar-chart',
    loadComponent: () => import('./05-bar-chart/bar-chart').then((m) => m.BarChart),
  },
  {
    path: 'scales',
    loadComponent: () => import('./06-scales/scales').then((m) => m.Scales),
  },
  {
    path: 'axes',
    loadComponent: () => import('./07-axes/axes').then((m) => m.Axes),
  },
  {
    path: 'updates',
    loadComponent: () => import('./08-updates/updates').then((m) => m.Updates),
  },
  {
    path: 'event-listeners',
    loadComponent: () =>
      import('./09-event-listeners/event-listeners').then((m) => m.EventListeners),
  },
  {
    path: 'zooming',
    loadComponent: () => import('./10-zooming/zooming').then((m) => m.Zooming),
  },
  {
    path: 'demo',
    loadComponent: () => import('./11-demo/pipeline-viewer-demo').then((m) => m.PipelineViewerDemo),
  },
  {
    path: 'demo-13',
    loadComponent: () => import('./13-demo/pipeline-viewer-demo').then((m) => m.PipelineViewerDemo),
  },
];
