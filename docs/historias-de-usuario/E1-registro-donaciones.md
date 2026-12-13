# E1 — Registro de donaciones

## HU-01 · Donar dinero vía Stellar testnet

**Como** donante, **quiero** enviar dinero a la fundación desde la página **para** que mi aporte quede registrado de forma verificable.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] El formulario pide monto y permite firmar el pago con la wallet (Freighter) en Stellar testnet.
  - [ ] El donante dona a un programa; en el MVP hay uno solo: "Donación monetaria". No elige proyectos.
  - [ ] Tras donar se muestra el hash de la transacción y un enlace al explorador.
  - [ ] Si el donante desiste (cancela la firma o usa "No deseo donar"), la donación queda como "Rechazada" y se muestra un mensaje claro.
  - [ ] Si el pago falla por un error técnico, la donación sigue "Pendiente" y se puede reintentar.
  - [ ] Una donación rechazada no suma en ningún total ni genera certificado.
  - [ ] Si más adelante llega un pago válido con su código, pasa a "Recibida": la cadena es la prueba.
- Notas: la fundación recibe donaciones en dinero (transferencias para seguridad social, salarios, servicios y arriendo), aunque no es su tipo preferido.

## HU-02 · Capturar datos obligatorios del donante

**Como** administrador de la fundación, **quiero** que cada donación guarde los datos mínimos **para** llevar el control y emitir certificados.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se piden: nombre, cédula o NIT, tipo de persona (natural/jurídica), tipo de donación, cuánto y qué se donó, y correo.
  - [ ] Los campos obligatorios se validan antes de enviar.
  - [ ] Los datos se guardan en un almacenamiento privado, nunca on-chain.
  - [ ] La donación nace en estado "Pendiente" (HU-22), ligada a un programa y sin reparto: su valor queda "Sin asignar" hasta que el administrador lo distribuya (HU-24).
- Notas: el correo es necesario para HU-08. Pueden añadirse más campos según nuestras necesidades.

## HU-03 · Registrar donación en especie (alimentos)

**Como** administrador, **quiero** registrar una donación de alimentos **para** que quede constancia de qué y cuánto llegó.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Solo un administrador con sesión puede registrarla, desde el tablero privado.
  - [ ] Se registran los datos mínimos de HU-02 más descripción, cantidad y unidad.
  - [ ] Nace "Pendiente" y la fundación confirma su recepción (HU-22).
  - [ ] La donación aparece en el tablero privado (HU-17).
  - [ ] No aparece en el tablero público del MVP.
- Notas: fuera del MVP, que solo recibe dinero. Quién define su valor en COP está [pendiente](../PENDIENTES-FUNDACION.md) (P-01).

## HU-04 · Registrar donación de objetos

**Como** administrador, **quiero** registrar objetos donados (ropa, juguetes, etc.) **para** llevar constancia de lo recibido.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Solo un administrador con sesión puede registrarlos.
  - [ ] Se registran los datos mínimos de HU-02 más descripción, cantidad y estado de los objetos.
  - [ ] Nacen "Pendientes" y la fundación confirma su recepción (HU-22).
  - [ ] La donación aparece en el tablero privado (HU-17).
- Notas: valor en COP pendiente (P-01).

## HU-05 · Registrar donación de servicio (voluntariado)

**Como** administrador, **quiero** registrar un servicio donado **para** que el voluntariado quede reconocido.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Solo un administrador con sesión puede registrarlo.
  - [ ] Se registran los datos mínimos de HU-02 más descripción del servicio y horas.
  - [ ] La fundación confirma que el servicio se prestó (HU-22).
  - [ ] La donación aparece en el tablero privado (HU-17).
  - [ ] No genera asiento contable; se informa en las notas de los estados financieros.

> **A futuro:** el registro de HU-03 a HU-05 se puede automatizar (por ejemplo, un formulario del donante que el administrador solo aprueba). No hace parte del MVP (P-08).

## HU-06 · Vincular la donación con la transacción vía memo

**Como** equipo de desarrollo, **queremos** enlazar el registro privado con la transacción on-chain **para** mantener trazabilidad sin exponer datos personales.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] El memo lleva el código del programa y un código único de la donación (por ejemplo `DM-7F3K9Q2A`), máximo 28 bytes.
  - [ ] Con el prefijo se sabe el programa leyendo solo la cadena, sin consultar la base de datos.
  - [ ] Con ese código se encuentra el registro privado de la donación.
  - [ ] El memo no contiene nombre, cédula ni correo.
  - [ ] Un pago sin memo válido se clasifica como "Sin clasificar".
