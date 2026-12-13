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
