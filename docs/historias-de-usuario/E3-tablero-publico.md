# E3 — Tablero público

Exigido por el programa del hackathon. Inspirado en plataformas de crowdfunding (Vaki, GoFundMe). En el MVP maneja un solo programa, "Donación monetaria", sin metas.

## HU-11 · Ver total donado

**Como** visitante público, **quiero** ver cuánto dinero se ha donado a la fundación **para** conocer el impacto acumulado.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] Se muestra el total acumulado del programa "Donación monetaria".
  - [x] No hay metas ni barras de progreso hacia una meta.
  - [x] El total sale de los pagos recibidos por la cuenta de la fundación en Stellar testnet.

## HU-12 · Ver uso previsto del dinero

**Como** visitante público, **quiero** saber en qué se usará el dinero **para** entender el destino de mi aporte.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] Se listan los proyectos activos: seguridad social, salarios, servicios y arriendo, otros costos y variables, servicios adicionales (transporte y actividades) y tangibles.
  - [x] El título y la descripción pública de cada uno los define el administrador (HU-23).
  - [x] La descripción es clara y entendible sin conocimientos técnicos.
- Notas: los administradores deciden a qué proyectos va el dinero y cuánto (HU-24); los montos se ven en HU-26.

## HU-13 · Ver transacciones estilo blockchain

**Como** visitante público, **quiero** ver cuánto donó cada persona en un registro tipo blockchain **para** verificar la transparencia.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] Cada transacción muestra hash, monto, fecha y como único identificador del donante la wallet acortada (sin alias).
  - [x] Cada transacción enlaza al explorador de Stellar.
  - [x] **No** se muestra ningún dato personal (nombre, cédula, correo).
  - [x] El orden es cronológico, de la más reciente a la más antigua.
  - [x] La presentación recuerda a un explorador de bloques (lista de transacciones con hash).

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

## HU-26 · Ver cuánto va a cada proyecto

**Como** donante, **quiero** ver cuánto del dinero recibido va a cada proyecto **para** saber en qué termina mi aporte.

- Prioridad: **Must** · Estado: Hecha
- Criterios de aceptación:
  - [x] Se muestra el monto repartido a cada proyecto y el monto "Sin asignar".
  - [x] La suma de los proyectos más "Sin asignar" coincide con el total recibido por el programa.
  - [x] Solo se publican montos agregados, sin datos personales.
  - [x] Se aclara que el total se verifica en la cadena y que el reparto lo declara la fundación.
- Notas: depende de HU-24.
