# Floristería Mundo Flor - E2E Test Automation

## Descripción
Proyecto de automatización E2E para la página web de Floristería Mundo Flor utilizando Playwright con TypeScript, implementando el patrón Page Object Model (POM) y siguiendo buenas prácticas de testing.

## 🚀 Tecnologías Utilizadas
- **Playwright** - Framework de automatización
- **TypeScript** - Lenguaje de programación
- **Node.js 18+** - Runtime de JavaScript
- **Page Object Model (POM)** - Patrón de diseño

## 📁 Estructura del Proyecto
```
floristeria-e2e-tests/
├── tests/
│   ├── e2e/
│   │   ├── amor.spec.ts          # Escenario 1: Categoría Amor
│   │   ├── cumple.spec.ts        # Escenario 2: Categoría Cumpleaños
│   │   └── data-driven.spec.ts   # Reto extra: Tests parametrizados
│   ├── fixtures/
│   │   └── test-data.ts          # Datos de prueba y configuración
│   └── pages/
│       ├── home.page.ts          # Página de inicio
│       ├── categoria.page.ts     # Página de categorías
│       ├── producto.page.ts      # Página de producto
│       └── carrito.page.ts       # Página del carrito
├── playwright.config.ts          # Configuración de Playwright
├── package.json
└── README.md
```

## ⚙️ Setup e Instalación

### Prerrequisitos
- Node.js 18 o superior
- npm o yarn

### Instalación
```bash
# Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd floristeria-e2e-tests

# Instalar dependencias
npm install

# Instalar navegadores de Playwright
npx playwright install --with-deps
```

## 🧪 Ejecución de Pruebas

### Comandos Disponibles
```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar pruebas en modo headed (visible)
npm run test:headed

# Ejecutar pruebas en modo debug
npm run test:debug

# Mostrar reporte HTML
npm run test:report

# Ejecutar interfaz de usuario de Playwright
npm run test:ui
```

### Ejecución por Archivo Específico
```bash
# Ejecutar solo pruebas de Amor
npx playwright test amor.spec.ts

# Ejecutar solo pruebas de Cumpleaños
npx playwright test cumple.spec.ts

# Ejecutar pruebas data-driven
npx playwright test data-driven.spec.ts
```

## 📋 Escenarios de Prueba

### Escenario 1: Categoría "Amor"
**Archivo:** `tests/e2e/amor.spec.ts`

**Descripción:** Seleccionar dos productos de la categoría "Amor" y agregarlos al carrito

**Criterios validados:**
- ✅ Navegación a la categoría Amor
- ✅ Selección de dos productos distintos
- ✅ Validación de exactamente 2 ítems en el carrito
- ✅ Verificación de nombres y precios
- ✅ Cálculo correcto del subtotal
- ✅ Interceptación de llamadas de red (status 2xx)

### Escenario 2: Categoría "Cumpleaños"
**Archivo:** `tests/e2e/cumple.spec.ts`

**Descripción:** Seleccionar un producto de "Cumpleaños", agregarlo y eliminarlo del carrito

**Criterios validados:**
- ✅ Navegación a la categoría Cumpleaños
- ✅ Adición de producto al carrito
- ✅ Verificación de actualización del contador del carrito
- ✅ Eliminación del producto del carrito
- ✅ Validación de carrito vacío
- ✅ Capturas de pantalla antes y después
- ✅ Uso de reintentos controlados (`test.retry`)

### Reto Extra: Data-Driven Tests
**Archivo:** `tests/e2e/data-driven.spec.ts`

**Características:**
- ✅ Tests parametrizados para múltiples categorías
- ✅ Pruebas cross-categoria
- ✅ Anotaciones avanzadas en reportes

## 🏗️ Arquitectura y Patrones

### Page Object Model (POM)
Cada página está representada por una clase que encapsula:
- Selectores de elementos
- Métodos de interacción
- Validaciones específicas de la página

### Selectores Resilientes
- Uso prioritario de `getByRole`, `getByText`, `data-testid`
- Múltiples estrategias de selección como fallback
- Evita XPaths frágiles

### Esperas Explícitas
- `expect(...).toBeVisible()`
- `expect(...).toHaveText()`
- `waitForLoadState('networkidle')`
- No uso de `waitForTimeout` (excepto casos específicos)

## 📊 Reportes y Trazabilidad

### Configuración de Reportes
- **HTML Report:** Reporte visual detallado
- **Traces:** Habilitados en `on-first-retry`
- **Videos:** Capturados en `on-failure`
- **Screenshots:** En fallos y puntos clave

### Capturas de Pantalla
Las pruebas incluyen capturas automáticas en:
- Estados antes y después de operaciones críticas
- Validaciones finales del carrito
- Errores y fallos

## 🔧 Configuración Avanzada

### playwright.config.ts
```typescript
- Proyecto: Chromium
- Timeout: 30 segundos
- Retries: 2 en CI, 0 en local
- Reportes: HTML, List, JUnit
- Base URL: https://www.floristeriamundoflor.com/
```

### Interceptación de Red
Validación de requests de "agregar al carrito":
- Status codes 2xx
- Timeout de 10 segundos
- Validación de respuesta JSON cuando aplica

## 🐛 Manejo de Errores y Estabilidad

### Estrategias Implementadas
1. **Selectores múltiples:** Fallbacks para elementos dinámicos
2. **Reintentos controlados:** Solo para el spec de Cumpleaños
3. **Esperas inteligentes:** `expect().toPass()` para operaciones async
4. **Manejo de disclaimers:** Detección automática de modales

### Debugging
Para debugging detallado:
```bash
npx playwright test --debug
npx playwright show-trace trace.zip
```

## 📈 Mejores Prácticas Implementadas

- ✅ **Nomenclatura clara:** Métodos y variables descriptivos
- ✅ **Reutilización:** Componentes compartidos entre páginas
- ✅ **Separación de responsabilidades:** POM bien segmentado
- ✅ **Datos parametrizados:** Fixtures para configuración
- ✅ **Validaciones robustas:** Múltiples niveles de verificación
- ✅ **Documentación:** Comentarios explicativos en código complejo

## 🚀 Mejoras Futuras Sugeridas

1. **Estado de sesión:** Implementar `storageState` para evitar pasos repetitivos
2. **Paralelización:** Configurar workers para ejecución concurrente
3. **CI/CD:** Integración con pipelines de deployment
4. **Cross-browser:** Extender a Firefox y Safari
5. **API Testing:** Validación directa de endpoints

## 🤝 Contribución

Para contribuir al proyecto:
1. Fork del repositorio
2. Crear branch feature
3. Seguir convenciones de naming
4. Añadir tests para nuevas funcionalidades
5. Crear Pull Request

## 📞 Contacto

Para dudas técnicas o mejoras, contactar a: diego.fernando.estepa.rincon@gmail.com
