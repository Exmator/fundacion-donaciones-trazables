# Historias de usuario — DonaClaro

Seguimiento de los requerimientos del Reto 1 "Donaciones trazables" con la fundación Semillas de Amor. Cada épica vive en su propio archivo; este índice es la fuente para el estado.

## Actores

- **Donante**: persona natural o jurídica que dona.
- **Visitante público**: cualquiera que abre el tablero público (no necesita cuenta).
- **Administrador de la fundación**: personal autorizado de Semillas de Amor.

## Reglas transversales

- Los datos personales (nombre, cédula/NIT, correo) **nunca** van on-chain ni en el tablero público. Viven en un backend/BD privada.
- Todo corre sobre **Stellar testnet**, sin dinero real y sin datos de niños ni pacientes.
- El memo de texto de Stellar admite máximo **28 bytes**: se usa un código corto que enlaza la transacción con el registro privado.
- Datos mínimos por donación (pedidos por la fundación): cuánto, qué se donó, nombre, cédula, tipo de donación, persona natural o jurídica.
- Tipos de donación: dinero, especie (alimentos), objetos (ropa, juguetes, etc.), servicio (voluntariado).
- **Programa** (público): es a lo que dona el donante. En el MVP hay uno solo, "Donación monetaria".
- **Proyecto** (interno, lo gestiona el administrador): organiza un programa y define qué tipos de donación acepta. El administrador reparte cada donación entre uno o varios proyectos, con montos; lo no repartido queda "Sin asignar".
- Proyectos iniciales, todos solo en dinero: seguridad social; salarios; servicios y arriendo; otros costos y variables; servicios adicionales (transporte y actividades); tangibles (propiedad, planta y equipo).
- Estados de una donación: **Pendiente**, **Recibida** y **Rechazada** (el donante quiso donar y luego desistió).
- El tablero público identifica al donante solo con la wallet acortada y muestra cuánto va a cada proyecto. Sin metas.
- El MVP solo recibe dinero. Especie, objetos y servicio quedan para después y los registra el administrador.

## Prioridad

MoSCoW: **Must** = MVP del hackathon, **Should** = si hay tiempo, **Could** = futuro.
Estados: Pendiente · En curso · Hecha.

## Seguimiento

| ID | Título | Épica | Prioridad | Estado |
|---|---|---|---|---|
| HU-01 | Donar dinero vía Stellar testnet | [E1](E1-registro-donaciones.md) | Must | Pendiente |
| HU-02 | Capturar datos obligatorios del donante | [E1](E1-registro-donaciones.md) | Must | Pendiente |
| HU-03 | Registrar donación en especie | [E1](E1-registro-donaciones.md) | Should | Pendiente |
| HU-04 | Registrar donación de objetos | [E1](E1-registro-donaciones.md) | Should | Pendiente |
| HU-05 | Registrar donación de servicio | [E1](E1-registro-donaciones.md) | Could | Pendiente |
| HU-06 | Vincular donación con la transacción vía memo | [E1](E1-registro-donaciones.md) | Must | Pendiente |
| HU-07 | Generar certificado de donación | [E2](E2-certificados.md) | Must | Pendiente |
| HU-08 | Enviar certificado por correo | [E2](E2-certificados.md) | Must | Pendiente |
| HU-09 | Descargar o reenviar certificado | [E2](E2-certificados.md) | Should | Pendiente |
| HU-10 | Verificar autenticidad del certificado | [E2](E2-certificados.md) | Could | Pendiente |
| HU-11 | Ver total donado | [E3](E3-tablero-publico.md) | Must | Pendiente |
| HU-12 | Ver uso previsto del dinero | [E3](E3-tablero-publico.md) | Must | Pendiente |
| HU-13 | Ver transacciones estilo blockchain | [E3](E3-tablero-publico.md) | Must | Pendiente |
| HU-14 | Actualización en vivo del tablero | [E3](E3-tablero-publico.md) | Should | Pendiente |
| HU-15 | Diseño extensible a varios programas | [E3](E3-tablero-publico.md) | Could | Pendiente |
| HU-16 | Acceso restringido del administrador | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-17 | Ver todas las donaciones con datos completos | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-18 | Filtrar, buscar y exportar | [E4](E4-tablero-privado.md) | Should | Pendiente |
| HU-19 | Reportes de transparencia por periodo | [E4](E4-tablero-privado.md) | Could | Pendiente |
| HU-20 | Listado de donantes con total donado | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-21 | Ver estado del certificado de cada donación | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-22 | Estado de la donación: pendiente, recibida o rechazada | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-23 | Gestionar proyectos | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-24 | Repartir una donación entre proyectos | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-25 | Segmentar el tablero por proyecto | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-26 | Ver cuánto va a cada proyecto | [E3](E3-tablero-publico.md) | Must | Pendiente |
| HU-27 | Configurar datos de la fundación y firmantes | [E4](E4-tablero-privado.md) | Should | Pendiente |
| HU-28 | Reasignar o corregir un reparto | [E4](E4-tablero-privado.md) | Could | Pendiente |
| HU-29 | Registrar gastos y pasivos | [E5](E5-modulo-financiero.md) | Could | Pendiente |
| HU-30 | Llevar el inventario de especie | [E5](E5-modulo-financiero.md) | Could | Pendiente |
| HU-31 | Registrar pagos de papás en efectivo | [E5](E5-modulo-financiero.md) | Could | Pendiente |
| HU-32 | Registrar propiedad, planta y equipo | [E5](E5-modulo-financiero.md) | Could | Pendiente |
| HU-33 | Ver el estado de situación financiera | [E5](E5-modulo-financiero.md) | Could | Pendiente |
| HU-34 | Ver el estado de resultados | [E5](E5-modulo-financiero.md) | Could | Pendiente |
| HU-35 | Ver el flujo de efectivo | [E5](E5-modulo-financiero.md) | Could | Pendiente |
| HU-36 | Ver en qué se invirtió cada donación | [E5](E5-modulo-financiero.md) | Could | Pendiente |

## Decisiones tomadas

Respuestas del equipo a las preguntas abiertas (12 de diciembre de 2026). Lo que depende de la fundación está en [Pendientes](../PENDIENTES-FUNDACION.md).

| # | Tema | Decisión |
|---|---|---|
| D-01 | Registro de especie, objetos y servicio | Lo hace el administrador; automatizarlo queda a futuro. |
| D-02 | BD y correo | SQLite en desarrollo y PostgreSQL en producción; correo intercambiable por el de la fundación. |
| D-03 | Donante en el tablero público | Solo wallet acortada. |
| D-04 | Uso del dinero | Los administradores deciden a qué proyectos va y cuánto. |
| D-05 | Certificado | Debe cumplir los requisitos legales. |
| D-06 | Programa y proyecto | El donante dona a un programa; el administrador reparte cada donación entre proyectos. |
| D-07 | Estados | Se añade "Rechazada". |
| D-08 | Proyectos iniciales | Los seis destinos del dinero listados arriba. |
| D-09 | Reasignación | No en el MVP; se documenta como posibilidad. |
| D-10 | Valor en COP | Automático para dinero; para especie está pendiente. |
| D-11 | Firmas | Representante legal y contador, configurables; no hay constancia RTE. |
| D-12 | Recepción de no monetarias | La fundación confirma o desconfirma con un botón. |
| D-13 | Módulo financiero | Épica propia, fuera del MVP y dentro del proyecto. |
