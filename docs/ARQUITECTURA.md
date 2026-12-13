# Arquitectura

DonaClaro registra donaciones de la fundación Semillas de Amor y las hace trazables sobre **Stellar testnet**. Esta arquitectura cubre las HU **Must** (MVP) y deja preparada la extensión a las HU Should y Could. Los flujos, clasificaciones y tratamientos contables salen de [`Info Stellar .docx.md`](Info%20Stellar%20.docx.md).

## Visión general

La cadena prueba que el pago existe; una **base de datos privada** guarda lo que no puede ser público (datos del donante, estado, proyecto, certificado, contabilidad). Un **backend** une ambas cosas.

```
Donante / Visitante / Administrador
        │
        ▼
  React (web)  ── donación · tablero público · tablero privado
        │  HTTP
        ▼
  API (controladores finos)
        │
        ▼
  Casos de uso (aplicación)  ──►  Dominio (entidades y reglas)
        │  puertos (interfaces)
        ▼
  Adaptadores:  SQL · Horizon · PDF · SMTP · Tasa de cambio · Sesión
```

Regla de dependencias: **todo apunta hacia el dominio**. El dominio y los casos de uso no importan SQL, Horizon, SMTP ni React.

## Principios SOLID aplicados

| Principio | Cómo se aplica |
|---|---|
| **S**: una responsabilidad | Un caso de uso por acción (`RegisterDonation`, `IssueCertificate`, …). Donación, certificado y contabilidad son módulos separados. |
| **O**: abierto a extensión | Cada tipo de donación y cada tratamiento contable es una clase que implementa una interfaz. Agregar especie, objetos o servicio es añadir clases, no editar casos de uso. Lo mismo con los estados financieros. |
| **L**: sustitución | Cualquier adaptador de un puerto (SQLite o PostgreSQL, SMTP o un falso de pruebas) se puede cambiar sin que el caso de uso lo note. |
| **I**: interfaces pequeñas | Un puerto por necesidad (`Mailer` solo envía; `ChainGateway` solo lee la cadena). Nadie depende de métodos que no usa. |
| **D**: depender de abstracciones | Los casos de uso reciben los puertos por constructor (inyección de dependencias). Los adaptadores se ensamblan en un único punto de composición. |

## Capas

```
src/
  domain/          entidades, reglas, catálogos, eventos
  application/     casos de uso + puertos (interfaces)
  infrastructure/  adaptadores: SQL, Horizon, PDF, SMTP, tasa, sesión
  api/             rutas HTTP, validación de entrada, autenticación
  main             composición: crea adaptadores e inyecta
web/               React
```

## Dominio

### Entidades

| Entidad | Datos clave |
|---|---|
| `Donor` | nombre o razón social, cédula o NIT, tipo de persona (natural/jurídica), correo |
| `Program` | código para el memo, nombre público, activo |
| `Project` | programa, nombre, descripción pública, tipos de donación aceptados, activo |
| `Donation` | donante, programa, tipo, valor o descripción y cantidad, estado (`PENDIENTE`/`RECIBIDA`/`RECHAZADA`), `requiresCertificate`, `memoCode`, `txHash?`, tasa COP usada, fecha de recepción |
| `Allocation` | donación, proyecto, monto (en stroops), administrador, fecha |
| `Certificate` | donación, número, estado (`NO_GENERADO`/`GENERADO`/`ENVIADO`/`FALLIDO`/`ANULADO`), fecha |
| `User` (admin) | correo, hash de contraseña |

**Programa y proyecto:** el donante dona a un *programa* (en el MVP solo "Donación monetaria"). Cada programa se organiza en *proyectos*, que gestiona el administrador. El administrador reparte cada donación recibida entre uno o varios proyectos (`Allocation`); lo que no se ha repartido queda "Sin asignar". Reglas: la suma de repartos no supera la donación, y en el MVP un reparto no se modifica.

### Estados de una donación

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE: el donante registra
    PENDIENTE --> RECIBIDA: pago verificado o confirmación del administrador
    PENDIENTE --> RECHAZADA: el donante desiste
    RECIBIDA --> PENDIENTE: desconfirmar (solo no monetarias)
    RECHAZADA --> RECIBIDA: llega un pago válido con su memo
```

### Tipos de donación (estrategia)

`DonationType` es una interfaz con una implementación por tipo: `MoneyDonation`, `InKindFoodDonation`, `ObjectDonation`, `ServiceDonation`. Cada una define sus campos, su validación y su política contable. `Project.accepts(type)` valida la asignación (HU-23, HU-24).

- MVP: solo `MoneyDonation` está implementada de punta a punta.
- Extensión: las otras tres se agregan sin tocar los casos de uso existentes.

## Modelo financiero y contable

Sigue la clasificación de `Info Stellar`. Es un módulo propio del dominio: cada hecho económico genera **asientos** (`LedgerEntry`) y los estados financieros se calculan desde ellos.

### Tratamiento por concepto (`AccountingPolicy`, una por fila)

| Concepto | Situación financiera | Resultados | Flujo de efectivo |
|---|---|---|---|
| Dinero recibido | Activo (bancos) | Ingreso por donaciones | Entrada de donaciones |
| Alimentos, juguetes, ropa (especie) | Activo tangible (inventario) | Ingreso al recibir; gasto al entregar | No entra |
| Otros en especie | Inventario o propiedad, planta y equipo | Ingreso al recibir | No entra |
| Voluntariado | No se registra | Se informa en notas | No entra |
| Pagos de papás en efectivo | Activo (caja) | Ingreso por cuotas o servicios | Entrada de pagos |
| Seguridad social y salarios | Pasivo si se debe | Gasto | Operación |
| Servicios y arriendo | Pasivo si se debe | Gasto | Operación |
| Otros costos y variables | Pasivo si se debe | Costo o gasto | Operación |
| Transporte y actividades | Pasivo si se debe | Gasto | Operación |
| Propiedad, planta y equipo | Activo tangible | Depreciación | Inversión |

### Categorías de uso del dinero (`ExpenseCategory`)

Catálogo cerrado, no texto libre: seguridad social, salarios, servicios y arriendo, otros costos y variables, servicios adicionales (transporte y actividades), tangibles (propiedad, planta y equipo). Son también los seis proyectos iniciales, todos solo en dinero. Alimenta la sección "uso del dinero" del tablero público (HU-12, HU-26) y el "en qué se invirtió" del tablero privado (HU-36).

### Eventos económicos

| Evento | Genera |
|---|---|
| `DonationReceived` (dinero) | ingreso por donaciones; entrada de efectivo |
| `DonationReceived` (especie) | entrada a inventario; ingreso al recibir |
| `InKindDelivered` | salida de inventario; gasto al entregar |
| `ParentPaymentReceived` | ingreso por cuotas o servicios; entrada de pagos |
| `ExpensePaid` / `LiabilityIncurred` | gasto, pasivo si se debe; flujo de operación |
| `AssetAcquired` / `AssetDepreciated` | activo tangible; inversión; depreciación |
| Voluntariado | no genera asiento (solo nota) |

Un suscriptor (`RecordLedgerEntry`) reacciona a cada evento y consulta la `AccountingPolicy` del concepto. Los casos de uso de donación no conocen la contabilidad.

### Estados financieros (solo lectura sobre los asientos)

- **Situación financiera:** activos tangibles y no tangibles, pasivos, patrimonio.
- **Resultados:** ingresos por donaciones (dinero y especie), ingresos por pagos de papás, gastos y costos, excedente o déficit.
- **Flujo de efectivo:** saldo inicial + entradas de donaciones + entradas de pagos − pagos y costos − compra de PP&E = saldo final.

### Alcance en el MVP

| Se implementa (MVP) | Queda diseñado, sin implementar |
|---|---|
| Catálogo de tipos, categorías y políticas | Gastos por categoría y proyecto |
| Política y asiento de *dinero recibido* | Inventario de especie y su entrega |
| `Donation.requiresCertificate` | Pagos de papás en efectivo (HU-31) |
| Vínculo proyecto → categoría de uso | Depreciación y PP&E |
| | Los tres estados financieros |

## Puertos y adaptadores

| Puerto | Responsabilidad | Adaptador inicial |
|---|---|---|
| `DonationRepository` | guardar y consultar donaciones y donantes | SQLite (dev) / PostgreSQL |
| `ProjectRepository` | proyectos y tipos aceptados | SQLite / PostgreSQL |
| `CertificateRepository` | certificados y su estado | SQLite / PostgreSQL |
| `LedgerRepository` | asientos | SQLite / PostgreSQL |
| `InventoryRepository` | movimientos de inventario (futuro) | SQLite / PostgreSQL |
| `AccountingPolicyRegistry` | política por concepto | en memoria (catálogo) |
| `ChainGateway` | verificar un pago, listar pagos de la fundación, seguir el stream | Horizon testnet |
| `CertificateRenderer` | generar el PDF | librería de PDF |
| `AllocationRepository` | repartos por donación y proyecto | SQLite / PostgreSQL |
| `FoundationSettings` | datos legales y firmantes | variables de entorno |
| `Mailer` | enviar correo con adjunto | SMTP (Nodemailer) |
| `ExchangeRateProvider` | valor en COP de XLM al confirmar | API pública de Coinbase, con tasa fija de respaldo |
| `AdminAuth` | iniciar sesión y validar sesión | sesión con cookie |
| `Clock` | hora actual (pruebas deterministas) | reloj del sistema |

## Cambiar de proveedor de correo o de base de datos

El caso de uso `SendCertificate` solo conoce este puerto:

```ts
export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  attachments: { filename: string; content: Uint8Array }[];
}

export interface Mailer {
  send(message: MailMessage): Promise<{ ok: boolean; detail?: string }>;
}
```

| Adaptador | Uso |
|---|---|
| `SmtpMailer` (Nodemailer) | demo y producción; sirve para cualquier servidor SMTP |
| `ConsoleMailer` | desarrollo y pruebas; no envía nada |
| Adaptador nuevo (API propia) | si la fundación usa un servicio sin SMTP |

El punto de composición elige el adaptador con variables de entorno: `MAIL_PROVIDER`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` y `MAIL_FROM`.

- **Demo:** `SmtpMailer` contra [Ethereal](https://ethereal.email), un SMTP de prueba gratuito que muestra cada mensaje en una vista previa y no lo entrega a buzones reales.
- **Fundación:** si usa Google Workspace, Outlook u otro SMTP, basta cambiar las variables. Con un servicio propio se escribe un adaptador que cumpla `Mailer`, sin tocar casos de uso.

La base de datos se cambia igual: los repositorios son puertos, y SQLite o PostgreSQL son adaptadores elegidos en la composición.

## Casos de uso

Cada uno hace una sola cosa. Las HU Must están en negrita.

| Caso de uso | HU | Notas |
|---|---|---|
| **`RegisterDonation`** | 02, 06 | crea la donación `PENDIENTE` y genera el `memoCode` con el código del programa |
| **`ConfirmMoneyDonation`** | 01, 22 | verifica en la cadena y pasa a `RECIBIDA` |
| **`RejectDonation`** | 01, 22 | el donante desiste: pasa a `RECHAZADA` |
| **`IssueCertificate`** | 07 | genera el PDF |
| **`SendCertificate`** | 08 | envía por correo y registra el estado |
| **`GetPublicDashboard`** | 11, 12, 13, 26 | total, proyectos, montos repartidos, sin asignar y transacciones |
| **`AdminLogin`** | 16 | |
| **`ListDonations`** | 17, 21, 22 | con programa, repartos, estado y estado del certificado |
| **`ListDonors`** | 20 | agrupa por cédula o NIT |
| **`ManageProjects`** | 23 | |
| **`AllocateDonation`** | 24 | valida estado `RECIBIDA`, saldo disponible y `Project.accepts(type)` |
| **`SummarizeByProject`** | 25, 26 | repartido por proyecto y sin asignar |
| `StreamPublicTransactions` | 14 | extensión |
| `RegisterInKindDonation` | 03, 04, 05 | extensión; la registra el administrador |
| `ConfirmReception`, `UnconfirmDonation` | 22 | extensión; para especie, objetos y servicio |
| `ResendCertificate` | 09 | extensión |
| `VerifyCertificate` | 10 | extensión |
| `FilterAndExportDonations` | 18 | extensión |
| `TransparencyReport` | 19 | extensión |
| `ConfigureFoundation` | 27 | extensión |
| `ReassignAllocation` | 28 | extensión; guarda historial |
| `RegisterExpense`, `DeliverInKind`, `RegisterParentPayment`, `RegisterAsset` | 29 a 32 | módulo financiero |
| `BuildFinancialPosition`, `BuildIncomeStatement`, `BuildCashFlow`, `TraceDonationSpending` | 33 a 36 | módulo financiero |

## Flujo de una donación en dinero

1. El donante elige el programa, llena sus datos y el monto. `POST /donations` crea la donación `PENDIENTE` con un `memoCode` como `DM-7F3K9Q2A` (programa + código único).
2. El frontend arma una transacción con una operación `payment` a la cuenta de la fundación y `Memo.text(memoCode)`.
3. Freighter firma y la app envía la transacción a Horizon. Se muestra el hash y el enlace al explorador. Si el donante cancela la firma, se llama `POST /donations/:id/reject`; si hay un error técnico, sigue `PENDIENTE` y puede reintentar.
4. El frontend llama `POST /donations/:id/confirm` con el hash.
5. El backend **no confía en el cliente**: consulta Horizon y comprueba que la transacción existe, que el destino es la fundación, que el monto coincide y que el memo es el `memoCode`.
6. La donación pasa a `RECIBIDA`, se guarda la tasa COP, se publica `DonationReceived` y se registra el asiento contable.
7. `IssueCertificate` genera el PDF y `SendCertificate` lo envía al correo. El estado del certificado queda registrado, incluso si el envío falla (se puede reintentar).
8. Después, el administrador reparte la donación entre proyectos y el tablero público actualiza los montos por proyecto.

Un vigilante opcional sobre el stream de Horizon sirve de respaldo si el donante cierra la página antes del paso 4.

## Datos y privacidad

- **Datos personales** (nombre, cédula o NIT, correo) viven solo en la BD privada. Nunca van en el memo ni en endpoints públicos.
- El memo lleva únicamente el `memoCode` (máximo 28 bytes), que no revela a quién pertenece sin acceso a la BD.
- **Tablero público:** se alimenta de la cadena (Horizon). Muestra hash, monto, fecha y wallet acortada, con enlace al explorador, en orden cronológico inverso. Así cualquiera puede verificar los datos sin confiar en nosotros. El donante solo se identifica por la wallet acortada.
- **Montos por proyecto:** salen de la BD como sumas, sin datos personales. A diferencia del total, no se verifican en la cadena: son lo que declara la fundación, y la página lo dice.
- **Tablero privado:** se alimenta de la BD y referencia el hash.
- Todo ocurre en testnet, sin dinero real y sin datos de niños ni pacientes.

## Certificado

Debe cumplir lo que pide la DIAN según `Info Stellar`:

| Campo | Fuente |
|---|---|
| Nombre o razón social, cédula o NIT del donante | BD (`Donor`) |
| Nombre, NIT y tipo de entidad (ESAL); constancia RTE | `FoundationSettings` (HU-27) |
| Fecha de la donación | cadena (`Processed`) |
| Clase de bien donado y cantidad | cadena (`Operations`) y tipo de donación |
| Valor en COP | `ExchangeRateProvider` con la fecha de la donación |
| Manera en que se efectuó | hash de la transacción (transferencia en blockchain) |
| Destinación | programa al que se donó (el reparto a proyectos es posterior) |
| Firmas autorizadas | representante legal y contador o revisor fiscal, desde `FoundationSettings` |

### Valor en COP

Para dinero, el cálculo es automático: al confirmar el pago se pide la tasa a `https://api.coinbase.com/v2/exchange-rates?currency=XLM` (campo `COP`) y se guarda con la donación, así el certificado no cambia después. Si la API falla se usa `XLM_COP_RATE` y el certificado lo marca como tasa de respaldo. Para donaciones en especie está pendiente definir quién fija el valor.

### Datos que aún no tenemos

El certificado incluye todos los campos legales, pero sin constancia RTE ni firmantes confirmados usa datos de prueba y la leyenda "Sin validez tributaria (testnet)". Ver [pendientes](PENDIENTES-FUNDACION.md).

## Seguridad

- La clave secreta de la fundación nunca está en el repositorio ni en la aplicación. La app solo necesita la clave pública de la cuenta receptora.
- Los secretos y URLs se configuran por variables de entorno.
- Sesión de administrador con cookie `httpOnly`; contraseñas guardadas con hash.
- Todo endpoint del tablero privado exige sesión; el tablero público es de solo lectura.
- Validación de entrada en la capa `api` y reglas de negocio en el dominio.

## Decisiones de diseño

| Decisión | Motivo |
|---|---|
| Backend y BD privada | Los datos personales no pueden ir a la cadena; certificados y correo exigen servidor |
| La cadena sigue siendo la fuente pública de verdad | Transparencia verificable sin confiar en la fundación |
| Confirmar el pago en el servidor | El cliente podría mentir sobre el hash |
| Sin contrato inteligente | El reto no lo requiere; un pago con memo basta y es auditable |
| Memo = código corto, no programa | Debe enlazar con el registro privado y caber en 28 bytes |
| Solo XLM en el MVP | Simplifica; USDC queda como extensión |
| Reparto por montos, no un proyecto por donación | La fundación decide a qué va y cuánto, y el donante puede seguir su aporte |
| Sin reasignación en el MVP | Evita historiales y reglas que la fundación aún no define |
| Contabilidad por asientos y políticas | Permite los tres estados financieros sin rehacer el modelo |
| Puertos y adaptadores | Cumple SOLID y permite cambiar BD, correo o red |

## Stack

TypeScript en frontend y backend, React para la web, API en Node, `@stellar/stellar-sdk` y Freighter, BD relacional (SQLite en desarrollo y PostgreSQL en producción) detrás de los repositorios.

## Limitaciones conocidas

- Horizon de testnet puede reiniciarse y el historial de testnet no es permanente.
- Los montos son XLM de testnet, sin valor real.
- El valor en COP depende de una API externa y no es la TRM oficial; el contador debe validarlo.
- Los montos por proyecto no están en la cadena.

## Hoja de ruta de extensión

1. HU Should: donaciones en especie y objetos, filtros y exportación, actualización en vivo, descargar y reenviar certificado.
2. HU Could: servicio (voluntariado), verificación del certificado, reportes, tablero público con varios programas, reasignación de repartos (HU-28).
3. Módulo financiero (épica E5, HU-29 a HU-36): gastos, inventario, pagos de papás, depreciación y los tres estados financieros.
4. Automatizar el registro de donaciones que no son en dinero, para que el administrador solo apruebe.

## Impacto en el código actual

Cambios que estas decisiones piden en `web/src/features/dashboards/`:

| Archivo | Cambio |
|---|---|
| `shared/dto/donation.dto.ts`, `shared/labels.ts` | estado `RECHAZADA`; `programId` y lista de repartos en vez de `projectId` |
| `admin/ports.ts`, `admin/adapters/` | `assignProject` pasa a repartir con montos; el historial queda para HU-28 |
| `admin/components/DonationsTable.tsx`, `admin/hooks/useDonations.ts` | formulario de reparto en lugar del selector de proyecto |
| `admin/model/summarize-by-project.ts`, `donation-rules.ts` | totales desde repartos; reglas de desconfirmar y rechazar |
| `admin/adapters/mock-admin-seed.ts` | seis proyectos y repartos de ejemplo |
| `public/content/fund-usage.ts`, `public/ports.ts` | seis proyectos en vez de tres y montos por proyecto |
