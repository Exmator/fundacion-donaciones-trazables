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
- **Proyecto** (interno, privado) es el destino de cada donación y define qué tipos acepta (solo dinero, dinero y alimentos, etc.). **Programa** (público) es lo que ve el visitante; en el MVP hay uno solo, que se mapea a un proyecto por defecto.
- Alcance del tablero público en el MVP: un solo programa, "Donación monetaria", sin metas.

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
| HU-22 | Estado de la donación: pendiente o recibida | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-23 | Gestionar proyectos | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-24 | Asignar una donación a un proyecto | [E4](E4-tablero-privado.md) | Must | Pendiente |
| HU-25 | Segmentar el tablero por proyecto | [E4](E4-tablero-privado.md) | Must | Pendiente |

## Preguntas abiertas

1. ¿Quién registra las donaciones en especie, objetos y servicio: el donante en la web o el administrador en el tablero privado?
2. ¿Qué backend/BD y servicio de correo usamos? (el stack no está definido; afecta HU-02 y HU-08).
3. ¿Se muestra algo del donante en el tablero público (alias opcional) o solo la wallet acortada?
4. ¿Quién define y edita el "uso previsto del dinero"?
5. ¿El certificado debe cumplir requisitos legales o tributarios en Colombia? Confirmar con la fundación.
6. ¿Quién asigna el proyecto: el donante al donar o el administrador después?
7. ¿Hace falta un estado adicional además de pendiente y recibida (por ejemplo cancelada o rechazada)?
8. ¿Qué proyectos iniciales existen y qué tipos de donación acepta cada uno? (lista de la fundación)
9. ¿Se puede reasignar a otro proyecto una donación ya recibida?
10. ¿Cómo se calcula el valor en COP del certificado (TRM) y quién lo confirma: la fundación o su contador?
11. ¿Quién es la firma autorizada del certificado (representante legal y contador o revisor fiscal) y dónde está la constancia del Régimen Tributario Especial?
12. ¿Quién confirma la recepción de donaciones en especie, objetos y servicio?
13. ¿Se crean HU para el módulo financiero (gastos por categoría, inventario de especie, pagos de papás, estados financieros)? Están diseñadas en la arquitectura pero sin HU.
