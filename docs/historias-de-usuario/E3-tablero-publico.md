# E3 — Tablero público

Exigido por el programa del hackathon. Inspirado en plataformas de crowdfunding (Vaki, GoFundMe). En el MVP maneja un solo programa, "Donación monetaria", sin metas.

## HU-11 · Ver total donado

**Como** visitante público, **quiero** ver cuánto dinero se ha donado a la fundación **para** conocer el impacto acumulado.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se muestra el total acumulado del programa "Donación monetaria".
  - [ ] No hay metas ni barras de progreso hacia una meta.
  - [ ] El total sale de los pagos recibidos por la cuenta de la fundación en Stellar testnet.

## HU-12 · Ver uso previsto del dinero

**Como** visitante público, **quiero** saber en qué se usará el dinero **para** entender el destino de mi aporte.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se listan los usos: seguridad social, salarios, servicios y arriendo.
  - [ ] La descripción es clara y entendible sin conocimientos técnicos.
- Notas: quién edita este contenido está en las preguntas abiertas.

## HU-13 · Ver transacciones estilo blockchain

**Como** visitante público, **quiero** ver cuánto donó cada persona en un registro tipo blockchain **para** verificar la transparencia.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Cada transacción muestra hash, monto, fecha y un identificador anónimo (wallet acortada).
  - [ ] Cada transacción enlaza al explorador de Stellar.
  - [ ] **No** se muestra ningún dato personal (nombre, cédula, correo).
  - [ ] El orden es cronológico, de la más reciente a la más antigua.
  - [ ] La presentación recuerda a un explorador de bloques (lista de transacciones con hash).

## HU-14 · Actualización en vivo

**Como** visitante público, **quiero** que el tablero se actualice solo **para** ver nuevas donaciones sin recargar.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Una donación nueva aparece en el tablero en pocos segundos.
  - [ ] El total se recalcula sin recargar la página.

## HU-15 · Diseño extensible a varios programas

**Como** equipo de desarrollo, **queremos** que el modelo soporte varios programas y tipos de donación **para** crecer después del MVP.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] El modelo de datos permite más de un programa (dinero, especie, ropa, etc.).
  - [ ] En el MVP solo se muestra "Donación monetaria" en la interfaz.
