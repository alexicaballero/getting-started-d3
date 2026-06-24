# D3 Getting Started 📊

Un proyecto educativo completo para aprender **D3.js** integrado con **Angular 22** y **TypeScript**. Este repositorio contiene una serie de lecciones progresivas que te guiarán desde los conceptos básicos de SVG hasta visualizaciones de datos interactivas avanzadas.

## 📋 Descripción del Proyecto

Este proyecto es un **plan de aprendizaje estructurado** para dominar D3.js con Angular. Incluye:

- **10 módulos de lecciones progresivas** que construyen conocimiento de forma incremental
- **1 demostración completa** de un caso de uso real (visualizador de anomalías en pipelines)
- **Componentes reutilizables** construidos con Angular standalone components
- **Ejemplos prácticos** con datos reales e interacciones de usuario

## 🎓 Estructura del Proyecto

### Lecciones Progresivas (src/app/)

| Módulo               | Tema               | Conceptos Clave                            |
| -------------------- | ------------------ | ------------------------------------------ |
| `01-svg`             | Fundamentos de SVG | Elementos SVG, atributos, coordenadas      |
| `02-basics`          | Selecciones D3     | Selecting, binding, updating               |
| `03-data-binding`    | Enlace de datos    | Data joins, enter/update/exit              |
| `04-create-svg`      | Crear elementos    | Append, attr, style                        |
| `05-bar-chart`       | Gráfico de barras  | Escalas, ejes, transiciones                |
| `06-scales`          | Escalas D3         | Linear, band, time scales                  |
| `07-axes`            | Ejes y etiquetas   | Axis generators, formatting                |
| `08-updates`         | Actualizar datos   | Transiciones, animaciones                  |
| `09-event-listeners` | Interactividad     | Click, hover, brush events                 |
| `10-zooming`         | Zoom y pan         | Comportamiento de zoom, transformaciones   |
| `11-demo`            | Caso Real          | Pipeline Viewer con detección de anomalías |

### Demo: Pipeline Viewer (src/app/11-demo/)

Una aplicación completa que visualiza pipelines de procesamiento de datos con detección automática de anomalías:

```
pipeline-viewer/
├── pipeline-viewer.ts         # Componente principal
├── pipeline-viewer.html       # Template
├── pipeline-viewer.scss       # Estilos
├── models/
│   ├── anomaly.model.ts       # Modelo de anomalías
│   ├── anomalyType.model.ts   # Tipos de anomalías
│   └── viewport.model.ts      # Modelo de vista
└── services/
    ├── anomaly.service.ts     # Lógica de anomalías
    └── anomalies.json         # Datos de ejemplo
```

## 🚀 Inicio Rápido

### Requisitos Previos

- **Node.js** >= 20.x
- **npm** >= 11.x
- **Angular CLI** >= 22.x

### Instalación

```bash
# Clonar el repositorio
git clone <tu-repositorio>
cd d3-getting-started

# Instalar dependencias
npm install
```

### Servidor de Desarrollo

```bash
npm start
# o
ng serve
```

Abre tu navegador en `http://localhost:4200/` para ver la aplicación. El servidor se recargará automáticamente cuando hagas cambios en el código.

## � Conceptos Clave de D3.js

### Selecciones (Selections)

```typescript
// Seleccionar elementos
d3.select('svg'); // Un elemento
d3.selectAll('circle'); // Múltiples elementos
selection.select(selector); // Dentro de una selección
selection.selectAll(selector); // Todos los descendientes
```

### Enlace de Datos (Data Binding)

```typescript
// El patrón fundamental de D3
d3.selectAll('circle')
  .data(data) // Enlacer datos
  .enter() // Elementos nuevos
  .append('circle') // Crear elementos
  .attr('r', (d) => d.value); // Establecer atributos
```

### Escalas (Scales)

```typescript
// Transformar datos en posiciones visuales
const scaleLinear = d3
  .scaleLinear()
  .domain([0, 100]) // Rango de entrada
  .range([0, 400]); // Rango de salida

const scaleBand = d3.scaleBand().domain(['A', 'B', 'C']).range([0, 300]);
```

### Ejes (Axes)

```typescript
// Crear ejes con etiquetas y marcas
const axisBottom = d3.axisBottom(scale);
const axisLeft = d3.axisLeft(scale);

d3.select('svg').append('g').call(axisBottom); // Invocar el generador de eje
```

### Transiciones (Transitions)

```typescript
// Animar cambios de atributos
d3.selectAll('circle')
  .transition()
  .duration(750)
  .attr('cy', (d) => yScale(d.value));
```

## 📖 Estructuras de Datos Comunes

### Dataset Básico

```json
[
  { "name": "Apple", "value": 25 },
  { "name": "Orange", "value": 18 },
  { "name": "Banana", "value": 22 }
]
```

### Dataset Jerárquico (Hierarchical)

```json
{
  "name": "root",
  "children": [
    {
      "name": "child1",
      "children": [
        { "name": "leaf1", "value": 10 },
        { "name": "leaf2", "value": 20 }
      ]
    }
  ]
}
```

### Dataset de Red (Network)

```json
{
  "nodes": [
    { "id": "Node A", "group": 1 },
    { "id": "Node B", "group": 2 }
  ],
  "links": [{ "source": "Node A", "target": "Node B", "value": 5 }]
}
```

## 🎯 Patrones Comunes de D3

### Enter-Update-Exit Pattern

```typescript
// El patrón más fundamental de D3
const circles = svg.selectAll('circle').data(data, (d) => d.id);

circles.exit().remove(); // Eliminar elementos antiguos
circles
  .enter() // Añadir elementos nuevos
  .append('circle')
  .attr('r', (d) => d.radius)
  .merge(circles) // Combinar enter + existing
  .attr('cx', (d) => xScale(d.x))
  .attr('cy', (d) => yScale(d.y));
```

### Event Handling

```typescript
selection
  .on('click', (event, d) => {
    console.log('Clicked:', d);
  })
  .on('mouseover', (event, d) => {
    d3.select(event.currentTarget).attr('fill', 'red');
  });
```

### Grouping Elements

```typescript
const groups = svg
  .selectAll('g')
  .data(data)
  .enter()
  .append('g')
  .attr('transform', (d, i) => `translate(${i * 50}, 0)`);

groups.append('circle');
groups.append('text');
```

## 💡 Mejores Prácticas

### Con Angular

1. **Usa Standalone Components** - Este proyecto utiliza componentes standalone
2. **Encapsula D3 en servicios** - Mantén la lógica D3 separada del componente
3. **Maneja el ciclo de vida** - Cleanup en `OnDestroy`
4. **Reactive Data** - Usa RxJS para actualizar visualizaciones

```typescript
export class ChartComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  ngOnInit() {
    this.dataService
      .getData()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => this.updateChart(data));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

### Rendimiento

- **Usa `key` function** en `.data()` para identificar elementos
- **Evita redibujados innecesarios** - usa `transition()` para cambios
- **Considera `virtualización`** para datasets grandes (10,000+ elementos)
- **Debounce** eventos de resize/scroll

### Accesibilidad

- Añade labels ARIA a elementos interactivos
- Proporciona texto alternativo para gráficos
- Asegura contraste suficiente de colores
- Soporta navegación por teclado

```typescript
d3.select('circle')
  .attr('role', 'img')
  .attr('aria-label', 'Data point: 25')
  .on('keydown', (event) => {
    if (event.key === 'Enter') handleClick();
  });
```

## 🔍 Debugging Tips

1. **Inspeciona selecciones**

   ```typescript
   console.log(d3.selectAll('circle').nodes());
   ```

2. **Verifica binding de datos**

   ```typescript
   d3.select('circle').data(); // Ver datos enlazados
   ```

3. **Usa Chrome DevTools**
   - Inspeciona atributos SVG
   - Revisa computadas estilos
   - Usa console para experimentar

4. **Observable Notebooks** - Excelente para prototipar y debuggear

## 🚀 Próximos Pasos

Después de completar todos los módulos de este proyecto:

1. **Experimenta** - Modifica ejemplos y crea nuevas visualizaciones
2. **Combina con datos reales** - Integra APIs externas
3. **Explora librerías** - Prueba Vega-Lite, Plotly, o Nivo
4. **Crea tu portfolio** - Documenta tus visualizaciones
5. **Comparte en Observable** - Participa en la comunidad D3

## 💻 Desarrollo

### Generar Nuevos Componentes

```bash
ng generate component component-name
ng generate service service-name
```

Para ver todas las opciones disponibles:

```bash
ng generate --help
```

### Build para Producción

```bash
npm run build
```

Los archivos compilados se almacenarán en el directorio `dist/`.

### Ejecución de Pruebas

```bash
npm test
```

Ejecuta las pruebas unitarias con [Vitest](https://vitest.dev/).

## 📦 Dependencias Principales

- **@angular/core** ^22.0.0 - Framework Angular
- **d3** ^7.9.0 - Librería de visualización de datos
- **@types/d3** ^7.4.3 - Tipos TypeScript para D3
- **rxjs** ^7.8.0 - Programación reactiva
- **vitest** ^4.0.8 - Framework de testing

## 🎯 Cómo Usar Este Proyecto

### Para Aprender

1. **Comienza con `01-svg`**: Familiarízate con los conceptos básicos de SVG
2. **Progresa secuencialmente**: Cada módulo construye sobre el anterior
3. **Experimenta**: Modifica el código y observa cómo cambian las visualizaciones
4. **Consulta la documentación**: [D3.js Documentation](https://d3js.org/)

### Para Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Crea una rama para tu feature: `git checkout -b feature/new-lesson`
2. Commit tus cambios: `git commit -am 'Add new lesson'`
3. Push a la rama: `git push origin feature/new-lesson`
4. Abre un Pull Request

## 📚 Recursos Sobre D3.js

### 📖 Documentación Oficial

- **[D3.js Official Documentation](https://d3js.org/)** - Referencia completa de D3.js
- **[D3 API Reference](https://github.com/d3/d3/blob/main/README.md)** - Documentación detallada de la API
- **[D3 Modules](https://github.com/d3)** - Repositorios de módulos individuales

### 🎓 Tutoriales y Guías

- **[D3 in Depth](https://www.d3indepth.com/)** - Explicaciones profundas de conceptos de D3
- **[Introduction to D3](https://observablehq.com/@d3/introduction-to-d3)** - Tutorial interactivo en Observable
- **[D3 Tutorial by Mike Bostock](https://bost.ocks.org/mike/tutorials/)** - Tutoriales del creador de D3
- **[Let's Make a Bar Chart](https://observablehq.com/@d3/bar-chart)** - Guía paso a paso
- **[Scatterplot](https://observablehq.com/@d3/scatterplot)** - Ejemplo completo de gráfico de dispersión

### 📊 Ejemplos y Galerías

- **[D3 Gallery](https://github.com/d3/d3/wiki/Gallery)** - Galería oficial de ejemplos
- **[Observable D3 Examples](https://observablehq.com/search?query=d3)** - Cientos de ejemplos interactivos
- **[D3.js Examples](https://github.com/d3/d3-plugins/wiki)** - Plugins y ejemplos comunitarios
- **[Bl.ocks.org](https://bl.ocks.org/)** - Galería visual de snippets D3
- **[CodingScribd - D3 Cheat Sheet](https://github.com/d3/d3/wiki/Cheat-Sheet)** - Referencia rápida

### 🌐 Comunidad y Blogs

- **[Observable Community](https://observablehq.com/)** - Plataforma de cuadernos colaborativos para D3
- **[Bostock's Thinking](https://bost.ocks.org/mike/)** - Blog del creador de D3
- **[D3 Slack Community](https://d3-slackin.herokuapp.com/)** - Comunidad en Slack
- **[Stack Overflow - D3 Tag](https://stackoverflow.com/questions/tagged/d3.js)** - Preguntas y respuestas
- **[Medium - D3.js](https://medium.com/tag/d3)** - Artículos en Medium

### 🛠️ Herramientas Relacionadas

- **[Vega-Lite](https://vega.github.io/vega-lite/)** - Especificación declarativa basada en D3
- **[Plotly.js](https://plotly.com/javascript/)** - Visualización interactiva con D3 como base
- **[Apache ECharts](https://echarts.apache.org/)** - Librería de gráficos basada en Zrender
- **[Nivo](https://nivo.rocks/)** - Componentes React construidos con D3

### 📚 Libros Recomendados

- **"Interactive Data Visualization for the Web"** por Scott Murray
- **"D3.js in Action"** por Elijah Meeks
- **"D3 4 Projects"** por Jerome Cukier y Oliver Beehrel

### 🎬 Canales de Aprendizaje (Video)

- **[D3.js Official YouTube](https://www.youtube.com/channel/UC_x5XG1OV2P6uZZ5FSVHx_A)** - Canal oficial
- **[Observable Notebooks](https://observablehq.com/@d3)** - Notebooks interactivos con visualizaciones
- **[LinkedIn Learning - D3.js](https://www.linkedin.com/learning/topics/d3-js)** - Cursos estructurados
- **[Udemy - D3.js Courses](https://www.udemy.com/courses/search/?q=d3.js)** - Cursos prácticos

### 🎯 Recursos por Tema

#### Escalas y Transformaciones

- [D3 Scales](https://github.com/d3/d3-scale)
- [Continuous Scales](https://observablehq.com/@d3/continuous-scales)
- [Band Scales](https://observablehq.com/@d3/band-scales)

#### Ejes y Anotaciones

- [D3 Axes](https://github.com/d3/d3-axis)
- [Axis Component](https://observablehq.com/@d3/axis-component)

#### Transiciones y Animaciones

- [D3 Transitions](https://github.com/d3/d3-transition)
- [Smooth Transitions](https://observablehq.com/@d3/smooth-transition)

#### Interactividad

- [D3 Brush](https://github.com/d3/d3-brush)
- [D3 Zoom](https://github.com/d3/d3-zoom)
- [Interactive Zoom and Drag](https://observablehq.com/@d3/zoom)

#### Manipulación de Datos

- [D3 Array](https://github.com/d3/d3-array)
- [Data Aggregation](https://observablehq.com/@d3/group-data)

### 🔧 Configuración con Angular

- **[D3 + Angular Guide](https://www.pluralsight.com/guides/d3-and-angular-create-interactive-visualizations)** - Integración D3-Angular
- **[Using D3 with TypeScript](https://github.com/d3/d3/blob/main/README.md#typescript)** - Tipos en TypeScript

### 📋 Checklists y Quick References

- **[D3 Cheat Sheet](https://github.com/d3/d3/wiki/Cheat-Sheet)** - Referencia rápida de métodos
- **[D3 Selection Reference](https://github.com/d3/d3-selection)** - Métodos de selección
- **[D3 Data Join Pattern](https://observablehq.com/@d3/data-join)** - Patrón fundamental de D3

### 🚀 Proyectos de Ejemplo Completos

- **[Visually Encoding Algebra](https://observablehq.com/@d3/visually-encoding-algebra)**
- **[Histogram](https://observablehq.com/@d3/histogram)**
- **[Hexbin Map](https://observablehq.com/@d3/hexbin-map)**
- **[Force-Directed Graph](https://observablehq.com/@d3/force-directed-graph)**
- **[Sunburst Diagram](https://observablehq.com/@d3/sunburst)**

## 📚 Recursos Generales

- **[Documentación de Angular](https://angular.io/docs)** - Framework Angular
- **[Guía de TypeScript](https://www.typescriptlang.org/docs/)** - Lenguaje TypeScript
- **[SVG Tutorial](https://developer.mozilla.org/en-US/docs/Web/SVG)** - Fundamentos de SVG

## 📄 Licencia

Este proyecto está disponible bajo licencia MIT.

## 👤 Autor

Creado como proyecto educativo para aprender D3.js con Angular.

---

**¡Disfruta aprendiendo D3.js con Angular! 🚀📊**
