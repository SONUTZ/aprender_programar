# Validación de la primera entrega

- `npm test`: **43 comprobaciones aprobadas**, 0 fallos. Incluye las 36 soluciones de referencia, integridad de los recursos locales, estructura del currículo, persistencia con IndexedDB simulado y validación de copias.
- Python: ejecución real con Pyodide y los paquetes locales; cálculos, limpieza CSV, agrupaciones y construcción de figuras.
- React: compilación JSX y comprobación del DOM con JSDOM; se ejercitan clics, escritura, filtros y actualización de estado. Esta simulación no valida el diseño visual en todos los navegadores.
- SQL: ejecución real con sql.js; comparación de columnas, filas y orden, partiendo de una base nueva en cada prueba.
- `npm run build`: compilación de producción completada, con manifiesto del shell y motores locales incluidos.
- `node scripts/check-server.mjs`: verifica por HTTP los recursos publicados y el tipo MIME de WebAssembly con el servidor iniciado.

La preparación offline está implementada con service worker y CacheStorage. Debe verificarse también en el navegador de destino mediante **Sin conexión → Preparar todo sin conexión**, desconexión, recarga y ejecución de un ejercicio de cada ruta. No se modifica la conexión del equipo automáticamente durante la entrega.

## Comprobación en Edge de esta entrega

- Se abrió el panel y el laboratorio, y se corrigió el desplazamiento del menú para pantallas de poca altura.
- La preparación terminó con **26 de 26 recursos** y ambas categorías como **Preparado**.
- Se detuvo temporalmente el servidor local, sin cambiar la red del equipo. La página recargó correctamente desde el service worker.
- Con el servidor aún detenido, se ejecutó Python y se recibió el fallo esperado de un ejercicio inicial sin resolver. No se otorgó avance artificial: el inicio quedó en **0 / 36**.
- Se pudo navegar a la lección SQL desde la caché. La ejecución de todas las soluciones SQL y React se validó con los motores y el DOM automatizado descritos arriba; no se ejecutó cada una manualmente en Edge.
- El servidor se reinicia al terminar la comprobación. La prueba de servidor detenido verifica la recuperación local desde la caché, no una prueba de todas las combinaciones de navegador y dispositivo.

No hay evaluación docente, cuentas, sincronización ni certificación. Las pruebas del alumno son formativas y sobre casos concretos, no equivalentes a una evaluación profesional del código.
