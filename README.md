# aprender_programar

Plataforma de aprendizaje en español hecha con React. Incluye **36 lecciones**, **36 ejercicios comprobables** y **3 proyectos finales** (incluidos en las 36 lecciones). La dificultad aumenta de inicial a intermedio y avanzado dentro de cada ruta; se puede explorar el contenido sin bloqueos.

## Abrir esta entrega

En Windows, abre **INICIAR.cmd**. Requiere Node.js 22 o posterior y abre **http://localhost:8550**. La copia local entregada incluye `dist`, por lo que iniciar no requiere instalar dependencias ni tener internet. No abras `index.html` con doble clic: los motores y el modo sin conexión necesitan HTTP/HTTPS.

### Descargar desde GitHub

El repositorio conserva el código fuente y el archivo de dependencias; los motores generados y `dist` se reconstruyen para evitar duplicar binarios en Git. Después de clonar o descargar el repositorio, ejecuta con internet:

```powershell
git clone https://github.com/SONUTZ/aprender_programar.git
cd aprender_programar
npm ci
npm run runtimes
npm test
npm run build
```

Luego abre **INICIAR.cmd** o ejecuta `node scripts/serve.mjs`. Para poder recargar sin internet, prepara los recursos desde **Sin conexión** en cada navegador.

### Plataforma publicada

Abre **https://sonutz.github.io/aprender_programar/**. El repositorio es el código fuente; esta dirección es la plataforma compilada.

El flujo `.github/workflows/pages.yml` instala dependencias, descarga y verifica los motores, ejecuta las pruebas y compila antes de publicar `dist`. Cada actualización de `main` vuelve a desplegar la plataforma si las comprobaciones pasan. En **Settings → Pages**, la fuente debe estar configurada como **GitHub Actions**, no como publicación directa de la raíz de `main`. El estado de cada publicación se puede consultar en **Actions**.

En la versión web, prepara también **Sin conexión → Preparar todo sin conexión**. La preparación se guarda en cada navegador; no se comparte con la versión de localhost. La página de GitHub Pages usa HTTPS y no requiere mantener encendido el servidor local.

## Las tres rutas

| Ruta | Contenido | Proyecto final |
| --- | --- | --- |
| Python para datos | Variables, tipos, condiciones, bucles, listas, funciones, NumPy, pandas, CSV, agrupaciones y Matplotlib | Informe de ventas desde CSV con total, resumen y gráfico |
| React y JavaScript | JSX, componentes, props, listas, condicionales, estado, eventos, formularios, filtros, efectos y hooks | Gestor de tareas con altas, validación y búsqueda |
| SQL para análisis | SELECT, filtros, orden, expresiones, agregados, grupos, NULL, CASE, JOIN, CTE y transacciones | Reporte comercial incluyendo clientes sin compras |

React es una biblioteca de JavaScript. NumPy, pandas y Matplotlib son bibliotecas de análisis, no lenguajes ni frameworks web. El laboratorio de Python funciona con Pyodide 0.27.7 / Python 3.12 y las versiones compatibles de sus paquetes.

## Cómo aprender

1. Abre una ruta y lee **Aprende**.
2. En **Tu reto**, sigue los pasos y consulta una pista si la necesitas.
3. Modifica el código. **Ejecutar** permite explorar; **Comprobar** ejecuta las condiciones del ejercicio.
4. La lección se completa cuando todas las comprobaciones pasan. Ver la solución o ejecutar sin comprobar no otorga avance.
5. Continúa la ruta o revisa **Proyectos**. **Mi código** conserva y permite descargar tus borradores.

Las pruebas revisan resultados concretos y algunas interacciones; no certifican dominio ni verifican exhaustivamente el estilo o la arquitectura de cada solución. La lección SQL de transacciones verifica el resultado del stock, no exige una forma única de escribir la transacción. Los proyectos finales tienen guías, no plantillas de producción.

## Usar sin internet

1. Abre la versión compilada y entra en **Sin conexión**.
2. Pulsa **Preparar todo sin conexión**. Espera que ambas categorías figuren como **Preparado**.
3. Conserva la misma dirección, perfil y navegador. Puedes recargar sin internet; el servidor local debe continuar encendido si accedes mediante localhost.
4. Comprueba una lección de cada ruta después de desconectar. Los motores se sirven localmente y no usan un servicio remoto de ejecución.

La preparación ocupa aproximadamente 32 MB de motores y unos 4 MB de interfaz. Se verifica SHA256 de los recursos descargados. Si se pausa, la siguiente preparación reutiliza archivos cacheados. Limpiar datos del navegador o una expulsión de caché por falta de espacio puede quitar esos recursos. El indicador comprueba la presencia de archivos; no garantiza que el navegador los retenga indefinidamente.

El service worker necesita **localhost o HTTPS**. Para publicar en internet, sirve `dist` completo mediante HTTPS. Cada dispositivo debe preparar sus propios recursos. Un acceso por IP HTTP desde otro equipo no ofrece el modo sin conexión. `npm run dev` sirve para desarrollar y no registra este service worker; usa la compilación para probarlo.

## Progreso y privacidad

Los borradores y resultados se guardan en **IndexedDB**, en el navegador. No hay cuentas, servidor de usuarios ni sincronización. Usa **Exportar progreso JSON** antes de cambiar de equipo o limpiar el navegador. La importación valida la estructura y pide confirmar el reemplazo. Las copias contienen el código escrito por el estudiante.

Python se ejecuta en un Web Worker y SQL en otro, con cancelación por terminación del worker. Cada ejecución SQL usa una base sintética nueva. Python dispone de un CSV sintético de seis filas. React transpila JSX con Babel y se muestra en un iframe con `sandbox="allow-scripts"`, sin mismo origen y con red bloqueada por CSP. Se admiten importaciones de React y react-dom/client, no un instalador libre de npm ni un entorno completo de Vite dentro del editor. Las vistas se reinician en cada ejecución; no se guarda el estado interno de la app de práctica.

Un bucle sincrónico infinito en React puede bloquear el proceso de la pestaña antes de que actúe el temporizador; en ese caso cierra o recarga la pestaña. El laboratorio es personal y formativo, no un sistema de ejecución de código no confiable para múltiples usuarios.

## Desarrollo

```powershell
npm ci
npm run runtimes
npm run dev
```

`npm run runtimes` descarga los paquetes oficiales compatibles con el lockfile de Pyodide, verifica SHA256 y genera un manifiesto de recursos. Requiere internet la primera vez. Los archivos generados grandes se excluyen de Git; deben regenerarse antes de una nueva compilación desde un clon.

```powershell
npm test
npm run build
node scripts/serve.mjs
```

La compilación incluye todos los recursos locales y genera el manifiesto de la interfaz y su versión del service worker. Publica el contenido de `dist` completo. El proyecto admite una subcarpeta porque usa recursos relativos y navegación por hash. Vite divide Babel en un archivo que también se precachea para poder practicar React sin red.

## Estructura

- `src/curriculum.js`: contenido, soluciones y condiciones de las 36 lecciones.
- `src/App.jsx`, `src/styles.css`: pantallas, progreso y diseño adaptable.
- `src/react-engine.js`: compilación JSX, vista aislada y pruebas de interacción.
- `src/storage.js`: guardado, copias y validación de avance.
- `src/offline.js`, `public/sw.js`: preparación y uso de caché.
- `public/runtime/*-worker.js`: motores de Python y SQL.
- `public/runtime/seed.sql`, `public/data/ventas.csv`: datos sintéticos de práctica.
- `scripts/prepare-runtimes.mjs`: empaquetado reproducible de motores locales.
- `scripts/build.mjs`: compilación y manifiestos.
- `tests`: currículo, almacenamiento, integridad y ejecución de soluciones de referencia.

## Alcance actual

Primera versión funcional individual. Incluye diseño para móvil, tablet y escritorio, búsqueda de lecciones, filtros por ruta y nivel, pistas, soluciones, descargas y copia/restauración de progreso. Un siguiente desarrollo puede incorporar cuentas, sincronización, más ejercicios con casos aleatorios y evaluación docente. Eso requiere diseño adicional de backend y no forma parte de esta versión.
# Desafíos y portafolio Full Stack

La sección **Desafíos y calendario** reúne 200 prácticas de Python, SQL, JavaScript y React. En **Proyectos** puedes abrir los 10 planes Full Stack con entregas y criterios de aceptación. Consulta [DESAFIOS.md](DESAFIOS.md) para el recorrido y los comandos.

