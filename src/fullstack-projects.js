export const fullstackProjects=[
 ['Tienda de inventario','Intermedio','React, FastAPI, PostgreSQL','Productos, movimientos de stock y ventas','Lista paginada y formulario de productos','API de movimientos con transacciones','Reporte de stock e integración','Una venta reduce el stock y se rechaza si no hay unidades.'],
 ['Gestor de reservas','Intermedio','React, Django REST, PostgreSQL','Calendario de espacios y reservas','Calendario y formulario de reserva','API con detección de cruces de horario','Historial y pruebas de concurrencia','Dos reservas del mismo espacio no pueden superponerse.'],
 ['Mesa de atención','Intermedio','React, FastAPI, SQLite','Tickets y seguimiento de solicitudes','Bandeja con filtros y detalle','API de estados y asignación','Historial y pruebas de flujo','Un ticket recorre estados válidos y conserva su historial.'],
 ['Panel de ventas','Intermedio','React, Django REST, PostgreSQL','Ventas con métricas por periodo','Filtros de fecha y gráficos','Agregaciones SQL y API de métricas','Exportación CSV y pruebas','Los totales del gráfico coinciden con las ventas filtradas.'],
 ['Biblioteca digital','Intermedio','React, FastAPI, PostgreSQL','Libros, lectores y préstamos','Catálogo y formulario de préstamo','API de disponibilidad y devoluciones','Pruebas de vencimientos y búsqueda','Un ejemplar prestado no se puede prestar otra vez.'],
 ['Gestión de pedidos','Avanzado','React, Django REST, PostgreSQL','Pedidos con estados y líneas','Carrito y detalle de pedido','API transaccional de pedidos','Seguimiento y pruebas de errores','Un pedido conserva sus importes y cambia de estado según reglas.'],
 ['Plataforma de cursos','Avanzado','React, FastAPI, PostgreSQL','Cursos, lecciones y progreso','Navegación de cursos y actividades','API de progreso por estudiante','Estadísticas y pruebas de avance','Completar una actividad actualiza el progreso sin duplicarlo.'],
 ['Gestión de almacenes','Avanzado','React, Django REST, PostgreSQL','Transferencias entre almacenes','Vista de existencias por sede','API de transferencias atómicas','Auditoría y pruebas de conciliación','Una transferencia conserva la suma total de unidades.'],
 ['Planificador de equipos','Avanzado','React, FastAPI, PostgreSQL','Tareas, responsables y dependencias','Tablero y calendario de tareas','API de dependencias y fechas','Detección de ciclos y pruebas','No se permite cerrar una tarea con dependencias pendientes.'],
 ['Marketplace de servicios','Avanzado','React, Django REST, PostgreSQL','Catálogo, solicitudes y seguimiento','Búsqueda y detalle de servicios','API de solicitudes y cambios de estado','Paginación, métricas y pruebas','Una solicitud mantiene su historial y aparece en los filtros correctos.']
].map(([title,level,stack,scope,frontend,backend,delivery,acceptance],i)=>({
 id:'fullstack-'+(i+1),title,level,stack,scope,
 milestones:['Define el modelo de datos y el contrato de la API.',frontend,backend,delivery],acceptance
}));
