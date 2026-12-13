# Tableros público y privado: guía de integración

Código en `web/src/features/dashboards/`. Cubre HU-11, 12, 13 (público) y HU-16, 17, 20, 21, 22, 23, 24, 25 (privado).

## Cómo está pensado para no depender del diseño

| Capa | Qué contiene | ¿Depende de la interfaz? |
|---|---|---|
| `shared/dto`, `*/ports.ts` | Contratos (DTOs) y puertos | No |
| `*/model`, `shared/format` | Reglas y formatos puros (probados) | No |
| `*/adapters` | Horizon, API REST y datos de ejemplo | No |
| `*/hooks` | Estado y acciones de cada pantalla | No (no devuelven JSX) |
| `*/components` | Marcado semántico sin estilos, con clases `tx-list__item`, etc. | Mínima |

Cada componente acepta una prop `render` que recibe los datos ya preparados, para reemplazar el marcado completo sin tocar la lógica:

```tsx
<TotalDonated render={(v) => <MiTarjeta titulo={v.programName} monto={v.amountLabel} />} />
```

O se puede ignorar el componente y usar el hook directamente (`usePublicTotal`, `useDonations`, ...).

## Conexión (ejemplo)

```tsx
// main.tsx
import {
  DashboardsProvider, createHorizonPublicApi, createHttpAdminApis, createHttpClient,
  createMockAdminApis, createMockPublicApi, readDashboardsConfig,
} from './features/dashboards';

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true';
const config = useMocks ? null : readDashboardsConfig(import.meta.env);

// Se crean una sola vez, fuera del render.
const publicApi = config ? createHorizonPublicApi({ config }) : createMockPublicApi();
const admin = config ? createHttpAdminApis(createHttpClient(config.adminApiBaseUrl)) : createMockAdminApis();

<DashboardsProvider publicApi={publicApi} admin={admin}>
  <App />
</DashboardsProvider>
```

Rutas (con react-router, por ejemplo):

```tsx
<Route path="/" element={<PublicDashboard />} />
<Route path="/admin/login" element={<LoginForm onSuccess={() => navigate('/admin')} />} />
<Route path="/admin" element={<AdminDashboard loginFallback={<Navigate to="/admin/login" replace />} />} />
```

Con `VITE_USE_MOCKS=true` se puede trabajar sin backend. Acceso de prueba del admin: `admin@fundacion.test` / `demo1234`. Todos los donantes y documentos de ejemplo son ficticios.

## Variables de entorno

```
VITE_FOUNDATION_PUBLIC_KEY=G...            # obligatoria
VITE_HORIZON_URL=https://horizon-testnet.stellar.org
VITE_EXPLORER_URL=https://stellar.expert/explorer/testnet
VITE_PROGRAM_NAME=Donación monetaria
VITE_API_URL=/api
VITE_USE_MOCKS=false
```

## Dependencias y configuración

- React 18 y TypeScript. No exige librería de rutas ni de estilos.
- `tsconfig`: `target` ES2020 o superior (usa `BigInt` para sumar montos).
- Pruebas: `npm i -D vitest` y `npx vitest run`.

## Contrato con el backend (tablero privado)

Sesión con cookie `httpOnly`. Sin sesión, cualquier endpoint responde **401**. Los tipos están en `shared/dto/`.

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `POST /admin/login` | `LoginRequestDto` | `AdminSessionDto` (y cookie) |
| `POST /admin/logout` | | 204 |
| `GET /admin/session` | | `AdminSessionDto` o 401 |
| `GET /admin/donations?status&certificateStatus&projectId&type` | | `AdminDonationDto[]` |
| `PUT /admin/donations/:id/project` | `{ projectId }` | `AdminDonationDto` |
| `GET /admin/donations/:id/assignments` | | `AssignmentChangeDto[]` |
| `POST /admin/donations/:id/received` | | `AdminDonationDto` |
| `POST /admin/donations/:id/certificate/resend` | | `AdminDonationDto` |
| `GET /admin/donors` | | `DonorSummaryDto[]` |
| `GET /admin/donors/:documentId` | | `DonorDetailDto` |
| `GET /admin/projects` | | `ProjectDto[]` |
| `POST /admin/projects` | `ProjectInputDto` | `ProjectDto` |
| `PUT /admin/projects/:id` | `ProjectInputDto` | `ProjectDto` |
| `PATCH /admin/projects/:id/active` | `{ active }` | `ProjectDto` |
| `GET /admin/projects/summary` | | `ProjectSummaryDto[]` |

Declarar `/admin/projects/summary` antes de `/admin/projects/:id`.

### Lo que debe cumplir el backend (registro de donaciones y certificados)

1. Toda donación nace `PENDIENTE`. Las de dinero pasan a `RECIBIDA` al confirmarse el pago en Stellar (`ConfirmMoneyDonation`). `POST .../received` solo aplica a especie, objetos y servicio.
2. `certificateStatus` debe actualizarlo `IssueCertificate` / `SendCertificate`: `NO_GENERADO`, `GENERADO`, `ENVIADO` o `FALLIDO`.
3. Las donaciones en dinero del MVP quedan en el proyecto por defecto "Donación monetaria".
4. `PUT .../project` debe rechazar (400/422) un proyecto desactivado o que no acepte el tipo, y guardar el cambio como `AssignmentChangeDto`.
5. Las referencias de comportamiento están en `admin/model/` (agrupar donantes, totales por proyecto, reglas). El backend puede replicarlas.

## Tablero público: de dónde sale cada dato

- **Total (HU-11):** suma de los pagos nativos exitosos que recibe la cuenta de la fundación en Horizon testnet. No tiene metas ni barras de progreso. Una cuenta sin fondear da 0.
- **Uso del dinero (HU-12):** `public/content/fund-usage.ts` (tres usos: seguridad social, salarios, servicios y arriendo). Falta definir quién lo edita.
- **Transacciones (HU-13):** hash acortado con enlace a stellar.expert, monto, fecha y wallet acortada, de la más reciente a la más antigua. No viaja ningún dato personal.

## Decisiones tomadas (revisar con el equipo)

1. **Alcance del público:** cuenta todos los pagos que llegan a la cuenta, no solo los que tienen un memo conocido.
2. **Totales del privado:** los totales de donantes y proyectos suman solo donaciones `RECIBIDA`; en proyectos se muestran aparte las pendientes.
3. **Monedas:** el dinero se muestra en XLM y, si el backend lo envía, también en COP (`valueCop`). Mientras no haya tasa definida, ese valor es referencial.
4. **Reenviar certificado:** el botón aparece cuando el certificado ya existe o falló.

## Cambios pendientes en el contrato

Decisiones posteriores a esta guía. El código actual todavía **no** las cumple; el detalle está en la [arquitectura](ARQUITECTURA.md#impacto-en-el-código-actual).

| Hoy | Debe quedar |
|---|---|
| Estados `PENDIENTE` y `RECIBIDA` | añadir `RECHAZADA` |
| `PUT /admin/donations/:id/project` con `{ projectId }` | reparto con montos, por ejemplo `POST /admin/donations/:id/allocations` con `{ projectId, amountXlm }` |
| Un `projectId` por donación | `programId` y una lista de repartos; lo que falte es "Sin asignar" |
| Historial de reasignaciones | fuera del MVP (HU-28) |
| Solo `POST .../received` | también desconfirmar y rechazar (no monetarias) |
| Dinero en el proyecto "Donación monetaria" | "Donación monetaria" es el programa; los proyectos son los seis destinos |
| Tres usos del dinero en el tablero público | seis proyectos con su monto repartido (HU-26) |

Las decisiones "Alcance del público" y "Totales del privado" de arriba siguen vigentes. El valor en COP ya tiene fuente definida (Coinbase, ver arquitectura).

