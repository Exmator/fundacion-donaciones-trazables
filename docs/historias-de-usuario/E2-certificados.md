# E2 — Certificados

## HU-07 · Generar certificado de donación

**Como** donante, **quiero** recibir un certificado de mi donación **para** tener un comprobante.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se genera automáticamente al confirmarse la donación, sin intervención de la fundación.
  - [ ] Incluye: cuánto y qué se donó, nombre, cédula o NIT, tipo de donación y tipo de persona (natural/jurídica).
  - [ ] Incluye fecha y, si aplica, el hash de la transacción.
  - [ ] Se genera en PDF.
  - [ ] Se registra el estado del certificado (generado) para el tablero privado (HU-21).

## HU-08 · Enviar certificado por correo

**Como** donante, **quiero** que el certificado llegue a mi correo **para** no tener que descargarlo manualmente.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se envía al correo capturado en HU-02 apenas se genera.
  - [ ] Si el envío falla, queda registrado y se puede reintentar.
  - [ ] Se registra el estado del certificado (enviado o fallido) para el tablero privado (HU-21).
- Notas: la fundación pidió "un correo o algo" para entregarlo; el correo es la opción por defecto.

## HU-09 · Descargar o reenviar certificado

**Como** donante o administrador, **quiero** descargar o reenviar un certificado **para** recuperarlo si no llegó.

- Prioridad: **Should** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Desde la confirmación de la donación se puede descargar el PDF.
  - [ ] El administrador puede reenviarlo desde el tablero privado.

## HU-10 · Verificar autenticidad del certificado

**Como** tercero, **quiero** comprobar que un certificado es auténtico **para** confiar en él.

- Prioridad: **Could** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] El certificado trae un código o QR que lleva a la transacción en el explorador.
  - [ ] La verificación no muestra datos personales.
