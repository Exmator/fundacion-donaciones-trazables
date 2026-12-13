# E2 — Certificados

## HU-07 · Generar certificado de donación

**Como** donante, **quiero** recibir un certificado de mi donación **para** tener un comprobante que cumpla los requisitos legales.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se genera automáticamente al confirmarse la donación, sin intervención de la fundación.
  - [ ] Donante: nombre o razón social, cédula o NIT y tipo de persona (natural/jurídica).
  - [ ] Fundación: nombre, NIT, tipo de entidad (ESAL) y constancia del Régimen Tributario Especial.
  - [ ] Donación: fecha, clase de bien donado, cantidad, manera en que se efectuó (hash de la transacción) y destinación (el programa).
  - [ ] Valor en COP calculado automáticamente con la tasa de la fecha; se guarda la tasa usada.
  - [ ] Firmas de representante legal y contador o revisor fiscal, tomadas de la configuración (HU-27).
  - [ ] Los datos que aún no entrega la fundación van marcados como de prueba, con la leyenda "Sin validez tributaria (testnet)".
  - [ ] Se genera en PDF.
  - [ ] Se registra el estado del certificado (generado) para el tablero privado (HU-21).
- Notas: lista de requisitos de la DIAN en [Info Stellar](../Info%20Stellar%20.docx.md). Datos legales y firmantes: [pendientes](../PENDIENTES-FUNDACION.md) P-02, P-03 y P-04.

## HU-08 · Enviar certificado por correo

**Como** donante, **quiero** que el certificado llegue a mi correo **para** no tener que descargarlo manualmente.

- Prioridad: **Must** · Estado: Pendiente
- Criterios de aceptación:
  - [ ] Se envía al correo capturado en HU-02 apenas se genera.
  - [ ] Si el envío falla, queda registrado y se puede reintentar.
  - [ ] Se registra el estado del certificado (enviado o fallido) para el tablero privado (HU-21).
  - [ ] La fundación puede usar su propio servicio de correo cambiando la configuración, sin modificar el código de los casos de uso.
  - [ ] En la demo se usa un correo de prueba (Ethereal) que muestra el mensaje sin entregarlo a buzones reales.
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
