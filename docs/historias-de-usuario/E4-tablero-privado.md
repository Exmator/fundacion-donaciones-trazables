# E4 — Tablero privado

Deseado por la fundación (no exigido por el programa). Solo para administradores.

## HU-16 · Acceso restringido del administrador

**Como** administrador, **quiero** iniciar sesión **para** que solo la fundación vea los datos de los donantes.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] El tablero privado exige autenticación.
  - [ ] Un usuario sin sesión es redirigido al login y no ve datos.

## HU-17 · Ver todas las donaciones con datos completos

**Como** administrador, **quiero** ver todas las donaciones de todos los tipos **para** llevar el control completo.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se listan donaciones de dinero, especie, objetos y servicio.
  - [ ] Cada fila muestra: cuánto, qué se donó, nombre, cédula o NIT, tipo de donación y tipo de persona.
  - [ ] Las donaciones en dinero muestran el hash de su transacción.

## HU-18 · Filtrar, buscar y exportar

**Como** administrador, **quiero** filtrar y exportar donaciones **para** consultarlas y reportarlas fuera de la herramienta.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se filtra por tipo de donación, fecha y tipo de persona.
  - [ ] Se busca por nombre o cédula.
  - [ ] Se exporta el resultado a CSV.

## HU-19 · Reportes de transparencia por periodo

**Como** administrador, **quiero** generar resúmenes por periodo **para** no armar a mano los reportes de transparencia.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se elige un rango de fechas y se obtiene un resumen por tipo de donación.
  - [ ] El resumen se puede descargar o imprimir.
- Notas: responde al problema descrito en el README (la fundación gasta tiempo armando reportes a mano).
