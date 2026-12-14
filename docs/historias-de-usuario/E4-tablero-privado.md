# E4 — Tablero privado

Deseado por la fundación (no exigido por el programa). Solo para administradores.

## HU-16 · Acceso restringido del administrador

**Como** administrador, **quiero** iniciar sesión **para** que solo la fundación vea los datos de los donantes.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] El tablero privado exige autenticación.
  - [x] Un usuario sin sesión es redirigido al login y no ve datos.

## HU-17 · Ver todas las donaciones con datos completos

**Como** administrador, **quiero** ver todas las donaciones de todos los tipos **para** llevar el control completo.

- Prioridad: **Must** · Estado: Hecha
- Notas: hoy solo se registran donaciones en dinero (HU-03 a HU-05 están fuera del MVP).
- Criterios de aceptación:
  - [x] Se listan donaciones de dinero, especie, objetos y servicio.
  - [x] Cada fila muestra: cuánto, qué se donó, nombre, cédula o NIT, tipo de donación y tipo de persona.
  - [x] Las donaciones en dinero muestran el hash de su transacción.
  - [x] Cada fila muestra también programa, reparto por proyectos (o "Sin asignar"), estado (HU-22) y estado del certificado (HU-21).

## HU-18 · Filtrar, buscar y exportar

**Como** administrador, **quiero** filtrar y exportar donaciones **para** consultarlas y reportarlas fuera de la herramienta.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se filtra por tipo de donación, fecha y tipo de persona.
  - [ ] Se busca por nombre o cédula.
  - [ ] Se filtra por proyecto, estado y estado del certificado.
  - [ ] Se exporta el resultado a CSV.

## HU-19 · Reportes de transparencia por periodo

**Como** administrador, **quiero** generar resúmenes por periodo **para** no armar a mano los reportes de transparencia.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se elige un rango de fechas y se obtiene un resumen por tipo de donación.
  - [ ] El resumen se puede descargar o imprimir.
- Notas: responde al problema descrito en el README (la fundación gasta tiempo armando reportes a mano).

## HU-20 · Listado de donantes con total donado

**Como** administrador, **quiero** ver la lista de personas que han donado y cuánto donó cada una **para** conocer a mis donantes.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] Los donantes se agrupan por cédula o NIT.
  - [x] Cada fila muestra nombre, tipo de persona (natural/jurídica), total donado y número de donaciones.
  - [x] Al abrir un donante se ven sus donaciones individuales.

## HU-21 · Ver el estado del certificado de cada donación

**Como** administrador, **quiero** saber si cada donación ya generó certificado **para** detectar los que faltan.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] Cada donación muestra el estado del certificado: no generado, generado, enviado o fallido.
  - [x] Se puede filtrar por ese estado.
  - [x] Desde la fila se puede reenviar el certificado (ver HU-09).
- Notas: depende de que HU-07 y HU-08 registren el estado.

## HU-22 · Estado de la donación: pendiente, recibida o rechazada

**Como** administrador, **quiero** ver y actualizar el estado de cada donación **para** saber qué llegó a la fundación y qué no.

- Prioridad: **Must** · Estado: En curso
- Notas: falta confirmar y desconfirmar donaciones no monetarias (no se registran aún) y que el administrador pueda rechazar.
- Criterios de aceptación:
  - [x] Toda donación nace como "Pendiente".
  - [x] Las donaciones en dinero pasan a "Recibida" automáticamente al confirmarse el pago en Stellar testnet.
  - [ ] Las de especie, objetos y servicio tienen un botón para confirmar la recepción ("Recibida") y otro para desconfirmarla (vuelve a "Pendiente").
  - [ ] Cuando el donante desiste, la donación queda "Rechazada"; el administrador también puede marcarla así.
  - [x] Una donación en dinero confirmada en la cadena no se puede desconfirmar ni rechazar.
  - [x] Las rechazadas no suman en los totales, no se reparten y no generan certificado.
  - [ ] Si se desconfirma una donación con certificado emitido, el certificado queda anulado ([pendiente](../PENDIENTES-FUNDACION.md) P-07).
  - [x] Se puede filtrar por estado.

## HU-23 · Gestionar proyectos

**Como** administrador, **quiero** crear y editar los proyectos de cada programa **para** organizar a dónde va lo que se recibe.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] Se puede crear, editar y desactivar un proyecto con nombre y descripción pública.
  - [x] Cada proyecto pertenece a un programa y define los tipos aceptados: dinero, especie, objetos, servicio o una combinación.
  - [x] Vienen precargados, solo en dinero: seguridad social; salarios; servicios y arriendo; otros costos y variables; servicios adicionales (transporte y actividades); tangibles (propiedad, planta y equipo).
  - [x] Un proyecto desactivado no recibe nuevos repartos.
  - [x] Un proyecto con dinero asignado no se puede desactivar, y la pantalla lo explica.
- Notas: el donante elige el programa; los proyectos los maneja la fundación.

## HU-24 · Repartir una donación entre proyectos

**Como** administrador, **quiero** repartir cada donación entre uno o varios proyectos con montos **para** decidir en qué se usa el dinero y cuánto.

- Prioridad: **Must** · Estado: En curso
- Notas: falta la confirmación antes de guardar.
- Criterios de aceptación:
  - [x] Solo se reparten donaciones "Recibidas", entre proyectos activos de su programa.
  - [x] La suma repartida no puede superar el valor de la donación; lo que falte queda "Sin asignar".
  - [x] Cada reparto guarda proyecto, monto, administrador y fecha.
  - [ ] Antes de guardar se pide confirmación, porque en el MVP un reparto no se modifica (HU-28).
  - [ ] Una donación que no es en dinero (futuro) va completa a un solo proyecto que acepte su tipo.

## HU-25 · Segmentar el tablero por proyecto

**Como** administrador, **quiero** ver lo recibido agrupado por proyecto **para** saber cuánto tiene cada uno.

- Prioridad: **Must** · Estado: En curso
- Notas: falta abrir un proyecto; hoy se ve filtrando el listado por proyecto.
- Criterios de aceptación:
  - [x] Se muestra el total repartido a cada proyecto y el total "Sin asignar".
  - [x] Se puede filtrar el listado de donaciones por proyecto.
  - [x] Las donaciones pendientes se totalizan por programa, porque aún no se pueden repartir.
  - [ ] Al abrir un proyecto se ve de qué donaciones viene su dinero.

## HU-27 · Configurar datos de la fundación y firmantes

**Como** administrador, **quiero** cambiar los datos legales de la fundación y quiénes firman **para** que los certificados sigan siendo válidos si cambian.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se editan nombre, NIT, tipo de entidad y constancia del Régimen Tributario Especial.
  - [ ] Se pueden cambiar, añadir o quitar firmantes (representante legal, contador o revisor fiscal).
  - [ ] Los certificados nuevos usan la configuración vigente; los ya emitidos no cambian.
- Notas: en el MVP estos datos salen de la configuración del servidor; la pantalla para editarlos es esta HU. Ver [pendientes](../PENDIENTES-FUNDACION.md) P-02 y P-03.

## HU-28 · Reasignar o corregir un reparto

**Como** administrador, **quiero** corregir un reparto ya guardado **para** arreglar errores o cambiar el destino de un dinero no gastado.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se puede mover un monto de un proyecto a otro proyecto activo del mismo programa.
  - [ ] Se conserva el historial: valor anterior, valor nuevo, administrador, fecha y motivo.
  - [ ] No se puede reasignar dinero que ya figure como gastado (HU-29).
- Notas: fuera del MVP; la política la debe confirmar la fundación (P-09).

