# E1 — Registro de donaciones

## HU-01 · Donar dinero vía Stellar testnet

**Como** donante, **quiero** enviar dinero a la fundación desde la página **para** que mi aporte quede registrado de forma verificable.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] El formulario pide monto y permite firmar el pago con la wallet (Freighter) en Stellar testnet.
  - [ ] El programa es único: "Donación monetaria".
  - [ ] Tras donar se muestra el hash de la transacción y un enlace al explorador.
  - [ ] Si el pago falla o se cancela, se muestra un mensaje claro y no se guarda la donación.
- Notas: la fundación recibe donaciones en dinero (transferencias para seguridad social, salarios, servicios y arriendo), aunque no es su tipo preferido.

## HU-02 · Capturar datos obligatorios del donante

**Como** administrador de la fundación, **quiero** que cada donación guarde los datos mínimos **para** llevar el control y emitir certificados.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se piden: nombre, cédula o NIT, tipo de persona (natural/jurídica), tipo de donación, cuánto y qué se donó, y correo.
  - [ ] Los campos obligatorios se validan antes de enviar.
  - [ ] Los datos se guardan en un almacenamiento privado, nunca on-chain.
  - [ ] La donación nace en estado "Pendiente" (HU-22) y con un proyecto asignado; las de dinero quedan en el proyecto por defecto "Donación monetaria" (HU-24).
- Notas: el correo es necesario para HU-08. Pueden añadirse más campos según nuestras necesidades.

## HU-03 · Registrar donación en especie (alimentos)

**Como** donante o administrador, **quiero** registrar una donación de alimentos **para** que quede constancia de qué y cuánto llegó.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se registran los datos mínimos de HU-02 más descripción, cantidad y unidad.
  - [ ] La donación aparece en el tablero privado (HU-17).
  - [ ] No aparece en el tablero público del MVP.
- Notas: quién la registra está en las preguntas abiertas.

## HU-04 · Registrar donación de objetos

**Como** donante o administrador, **quiero** registrar objetos donados (ropa, juguetes, etc.) **para** llevar constancia de lo recibido.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se registran los datos mínimos de HU-02 más descripción y cantidad.
  - [ ] La donación aparece en el tablero privado (HU-17).

## HU-05 · Registrar donación de servicio (voluntariado)

**Como** donante o administrador, **quiero** registrar un servicio donado **para** que el voluntariado quede reconocido.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se registran los datos mínimos de HU-02 más descripción del servicio y horas.
  - [ ] La donación aparece en el tablero privado (HU-17).

## HU-06 · Vincular la donación con la transacción vía memo

**Como** equipo de desarrollo, **queremos** enlazar el registro privado con la transacción on-chain **para** mantener trazabilidad sin exponer datos personales.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] El memo de la transacción contiene un código corto de máximo 28 bytes.
  - [ ] Con ese código se encuentra el registro privado de la donación.
  - [ ] El memo no contiene nombre, cédula ni correo.
  - [ ] Un pago sin memo válido se clasifica como "Sin clasificar".
