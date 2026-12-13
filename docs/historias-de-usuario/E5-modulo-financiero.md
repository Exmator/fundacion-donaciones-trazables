# E5 — Módulo financiero

Parte del proyecto, **fuera del MVP**. Sigue las clasificaciones y tratamientos contables de [Info Stellar](../Info%20Stellar%20.docx.md). Solo para administradores; sin datos de niños ni pacientes.

## HU-29 · Registrar gastos y pasivos

**Como** administrador, **quiero** registrar cada gasto por categoría y proyecto **para** saber en qué se usó el dinero.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Categorías: seguridad social, salarios, servicios y arriendo, otros costos y variables, transporte y actividades.
  - [ ] Cada gasto guarda concepto, monto en COP, fecha, proyecto y soporte.
  - [ ] Si todavía se debe, queda como pasivo; al pagarlo sale del efectivo (flujo de operación).

## HU-30 · Llevar el inventario de especie

**Como** administrador, **quiero** registrar entradas y entregas de donaciones en especie **para** saber qué hay disponible.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Alimentos, juguetes y ropa recibidos entran al inventario como activo e ingreso.
  - [ ] Al entregarlos salen del inventario y se registra el gasto.
  - [ ] No se puede entregar más de lo que hay, y no se guardan datos de los beneficiarios.

## HU-31 · Registrar pagos de papás en efectivo

**Como** administrador, **quiero** registrar los pagos en efectivo de los padres **para** incluirlos en las cuentas.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Cada pago guarda concepto (cuota o servicio), monto en COP y fecha, sin datos del niño.
  - [ ] Aumenta la caja y cuenta como ingreso por cuotas o servicios, separado de las donaciones.

## HU-32 · Registrar propiedad, planta y equipo

**Como** administrador, **quiero** registrar los bienes tangibles y su depreciación **para** reflejar lo que tiene la fundación.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Cada bien guarda descripción, valor, fecha de adquisición y vida útil.
  - [ ] Una compra cuenta como inversión en el flujo de efectivo, no como gasto.
  - [ ] La depreciación del periodo aparece en resultados.

## HU-33 · Ver el estado de situación financiera

**Como** administrador, **quiero** ver activos, pasivos y patrimonio **para** conocer la posición de la fundación.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Muestra activos tangibles y no tangibles, total de activos, pasivos y patrimonio.
  - [ ] Se calcula a una fecha elegida, a partir de los asientos.
  - [ ] Activos = pasivos + patrimonio.

## HU-34 · Ver el estado de resultados

**Como** administrador, **quiero** ver ingresos y gastos de un periodo **para** saber si hubo excedente o déficit.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Separa ingresos por donaciones (dinero y especie) de ingresos por pagos de papás.
  - [ ] Muestra gastos, costos, depreciación y el excedente o déficit.
  - [ ] El voluntariado no suma valores: aparece en una nota.

## HU-35 · Ver el flujo de efectivo

**Como** administrador, **quiero** ver cómo se movió el efectivo **para** planear los pagos.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Saldo inicial + entradas de donaciones + entradas de pagos − pagos y costos − compra de propiedad, planta y equipo = saldo final.
  - [ ] Las donaciones en especie no aparecen.
  - [ ] Se puede exportar junto con los otros dos estados.

## HU-36 · Ver en qué se invirtió cada donación

**Como** administrador, **quiero** ver los gastos pagados con cada donación **para** demostrar su destino real.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Cada gasto se vincula a uno o varios repartos (HU-24).
  - [ ] Al abrir una donación se ve: repartido, gastado y saldo por proyecto.
  - [ ] Figura en el listado privado junto con monto, certificado y proyectos.

