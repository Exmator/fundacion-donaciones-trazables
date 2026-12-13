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
  - [ ] Cada fila muestra también programa, reparto por proyectos (o "Sin asignar"), estado (HU-22) y estado del certificado (HU-21).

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

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Los donantes se agrupan por cédula o NIT.
  - [ ] Cada fila muestra nombre, tipo de persona (natural/jurídica), total donado y número de donaciones.
  - [ ] Al abrir un donante se ven sus donaciones individuales.

## HU-21 · Ver el estado del certificado de cada donación

**Como** administrador, **quiero** saber si cada donación ya generó certificado **para** detectar los que faltan.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Cada donación muestra el estado del certificado: no generado, generado, enviado o fallido.
  - [ ] Se puede filtrar por ese estado.
  - [ ] Desde la fila se puede reenviar el certificado (ver HU-09).
- Notas: depende de que HU-07 y HU-08 registren el estado.

## HU-22 · Estado de la donación: pendiente, recibida o rechazada

**Como** administrador, **quiero** ver y actualizar el estado de cada donación **para** saber qué llegó a la fundación y qué no.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Toda donación nace como "Pendiente".
  - [ ] Las donaciones en dinero pasan a "Recibida" automáticamente al confirmarse el pago en Stellar testnet.
  - [ ] Las de especie, objetos y servicio tienen un botón para confirmar la recepción ("Recibida") y otro para desconfirmarla (vuelve a "Pendiente").
  - [ ] Cuando el donante desiste, la donación queda "Rechazada"; el administrador también puede marcarla así.
  - [ ] Una donación en dinero confirmada en la cadena no se puede desconfirmar ni rechazar.
  - [ ] Las rechazadas no suman en los totales, no se reparten y no generan certificado.
  - [ ] Si se desconfirma una donación con certificado emitido, el certificado queda anulado ([pendiente](../PENDIENTES-FUNDACION.md) P-07).
  - [ ] Se puede filtrar por estado.

## HU-23 · Gestionar proyectos

**Como** administrador, **quiero** crear y editar proyectos e indicar qué tipos de donación acepta cada uno **para** organizar a dónde va lo que se recibe.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se puede crear, editar y desactivar un proyecto con nombre y descripción.
  - [ ] Cada proyecto define los tipos aceptados: dinero, especie, objetos, servicio, o cualquier combinación.
  - [ ] Hay proyectos solo en dinero y proyectos mixtos (por ejemplo dinero y alimentos).
  - [ ] Un proyecto desactivado no puede recibir nuevas asignaciones, pero conserva su historial.
- Notas: "proyecto" es interno y privado. El "programa" público del MVP ("Donación monetaria") se mapea a un proyecto por defecto.

## HU-24 · Asignar una donación a un proyecto

**Como** administrador, **quiero** asignar o reasignar cada donación a un proyecto **para** que cada aporte tenga un destino definido.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Cada donación tiene un proyecto asignado.
  - [ ] Solo se puede asignar a un proyecto que acepte el tipo de esa donación (por ejemplo, alimentos no pueden ir a un proyecto solo en dinero).
  - [ ] Las donaciones en dinero del MVP quedan en el proyecto por defecto "Donación monetaria".
  - [ ] Se registra el cambio cuando se reasigna.

## HU-25 · Segmentar el tablero por proyecto

**Como** administrador, **quiero** ver las donaciones agrupadas por proyecto **para** saber cuánto ha recibido cada uno.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se muestran totales por proyecto y, dentro de cada uno, por tipo de donación.
  - [ ] Se puede filtrar el listado de donaciones por proyecto.
  - [ ] Los totales distinguen donaciones pendientes de recibidas.
