# Tableros público y privado: guía de integración

Código en `web/src/features/dashboards/`. Cubre HU-11, 12, 13 y 26 (público) y HU-16, 17, 20, 21, 22, 23, 24 y 25 (privado). Sigue la [arquitectura](ARQUITECTURA.md): programa "Donación monetaria", seis proyectos y repartos por monto.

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

O se puede ignorar el componente y usar el hook directamente (`usePublicTotal`, `useFundUsage`, `useDonations`, ...).

## Conexión (ejemplo)

```tsx
// main.tsx
import {
  DashboardsProvider, createHorizonPublicApi, createHttpAdminApis, createHttpClient,
  createHttpPublicProjectsSource, createMockAdminApis, createMockPublicApi,
  createStaticProjectsSource, readDashboardsConfig, withFallback,
} from './features/dashboards';

const useMocks = import.meta.env.VITE_USE_MOCKS === 'true';
const config = useMocks ? null : readDashboardsConfig(import.meta.env);

// Se crean una sola vez, fuera del render.
// El total y las transacciones salen de Horizon; los proyectos y sus montos, del backend.
// Si el backend no responde, se muestran los seis proyectos sin montos.
const publicApi = config
  ? createHorizonPublicApi({
      config,
      projects: withFallback(createHttpPublicProjectsSource(config.adminApiBaseUrl), createStaticProjectsSource()),
    })
  : createMockPublicApi();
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

Para pasar una página de tablero con datos inventados a datos reales, basta reemplazar esos datos por el hook que corresponda (`useDonations`, `useDonors`, `useProjects`, `useProjectSummaries`) y envolver la página en `DashboardsProvider`.

## Variables de entorno

```
VITE_FOUNDATION_PUBLIC_KEY=G...            # obligatoria
VITE_HORIZON_URL=https://horizon-testnet.stellar.org
VITE_EXPLORER_URL=https://stellar.expert/explorer/testnet
VITE_PROGRAM_NAME=Donación monetaria
VITE_API_URL=/api                          # backend: tablero privado y /public/projects
VITE_USE_MOCKS=false
```

## Dependencias y configuración

- React 18 y TypeScript. No exige librería de rutas ni de estilos.
- `tsconfig`: `target` ES2020 o superior (usa `BigInt` para sumar montos).
- Pruebas: `npm i -D vitest` y `npx vitest run`.

## Contrato con el backend

Sesión con cookie `httpOnly`. Sin sesión, los endpoints de `/admin` responden **401**. Los tipos están en `shared/dto/`.

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `POST /admin/login` | `LoginRequestDto` | `AdminSessionDto` (y cookie) |
| `POST /admin/logout` | | 204 |
| `GET /admin/session` | | `AdminSessionDto` o 401 |
| `GET /admin/donations?status&certificateStatus&projectId&type&unassigned=true` | | `AdminDonationDto[]` |
| `POST /admin/donations/:id/allocations` | `AllocationInputDto` `{ projectId, amountXlm }` | `AdminDonationDto` |
| `POST /admin/donations/:id/received` | | `AdminDonationDto` |
| `POST /admin/donations/:id/unconfirm` | | `AdminDonationDto` |
| `POST /admin/donations/:id/reject` | | `AdminDonationDto` |
| `POST /admin/donations/:id/certificate/resend` | | `AdminDonationDto` |
| `GET /admin/donors` | | `DonorSummaryDto[]` |
| `GET /admin/donors/:documentId` | | `DonorDetailDto` |
| `GET /admin/projects` | | `ProjectDto[]` |
| `POST /admin/projects` | `ProjectInputDto` | `ProjectDto` |
| `PUT /admin/projects/:id` | `ProjectInputDto` | `ProjectDto` |
| `PATCH /admin/projects/:id/active` | `{ active }` | `ProjectDto` |
| `GET /admin/projects/summary` | | `AllocationSummaryDto` |
| `GET /public/projects` (sin sesión) | | `PublicProjectsDto` |

Declarar `/admin/projects/summary` antes de `/admin/projects/:id`.

### Lo que debe cumplir el backend

1. **Estados.** Toda donación nace `PENDIENTE`. Las de dinero pasan a `RECIBIDA` al confirmarse el pago en Stellar (`ConfirmMoneyDonation`) y a `RECHAZADA` cuando el donante desiste (`POST /donations/:id/reject`, la ruta del donante, no la de `/admin`). `received`, `unconfirm` y `reject` del administrador solo aplican a especie, objetos y servicio: con una donación en dinero deben responder 400/422.
2. **Certificado.** `certificateStatus` es `NO_GENERADO`, `GENERADO`, `ENVIADO`, `FALLIDO` o `ANULADO`. El front no ofrece reenviar uno anulado. El mock anula el certificado al desconfirmar; es un supuesto, confirmarlo con la arquitectura.
3. **Repartos.** `POST .../allocations` debe rechazar (400/422, con mensaje en español) si la donación no está `RECIBIDA` o no es en dinero, si el proyecto está desactivado o no acepta el tipo, si el monto no es mayor que cero con hasta 7 decimales, o si supera el saldo (monto de la donación menos lo ya repartido). Lo no repartido es "Sin asignar". Un reparto no se modifica en el MVP: no hay `PUT` ni `DELETE`.
4. **Datos de cada donación.** `AdminDonationDto` trae `programId`, `programName` y la lista `allocations` (con `allocatedBy` y `allocatedAt`). Ya no trae `projectId` ni `projectName`.
5. **Proyectos.** Los seis iniciales son solo en dinero y pertenecen al programa "Donación monetaria". Si `ProjectInputDto.programId` no viene, usar el programa por defecto.
6. **Resumen.** `GET /admin/projects/summary` devuelve lo repartido por proyecto y por tipo (con el valor en pesos proporcional a la tasa guardada), lo recibido sin repartir (`unassigned`) y lo pendiente (`pending`, solo donaciones `PENDIENTE`).
7. **Proyectos públicos.** `GET /public/projects` no exige sesión ni expone datos personales: nombre, descripción pública y `allocatedXlm` (suma de repartos) por proyecto, más `unassignedXlm`.
8. **Referencias de comportamiento** en `admin/model/` (agrupar donantes, totales, reglas de reparto). El backend puede replicarlas.

## Tablero público: de dónde sale cada dato

- **Total (HU-11):** suma de los pagos nativos exitosos que recibe la cuenta de la fundación en Horizon testnet. No tiene metas ni barras de progreso. Una cuenta sin fondear da 0.
- **Proyectos y montos (HU-12, HU-26):** seis proyectos con su descripción y lo que la fundación declara repartido, más lo que falta repartir. Vienen del backend (`GET /public/projects`) y la página avisa que **no se verifican en la cadena**. Si el backend no responde, se muestran los seis proyectos sin montos (`public/content/fund-usage.ts`). Falta definir quién edita las descripciones.
- **Transacciones (HU-13):** hash acortado con enlace a stellar.expert, monto, fecha y wallet acortada, de la más reciente a la más antigua. No viaja ningún dato personal.

## Decisiones tomadas (revisar con el equipo)

1. **Alcance del público:** el total cuenta todos los pagos que llegan a la cuenta, no solo los que tienen un memo conocido.
2. **Totales del privado:** los de proyectos suman solo lo repartido; lo recibido sin repartir y lo pendiente se muestran aparte. Los de donantes suman solo donaciones `RECIBIDA`, pero `donationsCount` cuenta todas las registradas, incluidas las rechazadas.
3. **Monedas:** el dinero se muestra en XLM y, si el backend lo envía, también en COP (`valueCop`, con la tasa guardada al confirmar). El valor en COP no es la TRM oficial.
4. **Reenviar certificado:** el botón aparece cuando el certificado ya existe o falló, y no cuando está anulado.
5. **Repartos solo en dinero:** en el MVP los proyectos solo reciben dinero. Las donaciones no monetarias se listan y se reciben, pero no se reparten.

## Qué cambió frente a la versión anterior

Ya aplicado en el código (ver "Impacto en el código actual" de la arquitectura):

| Antes | Ahora |
|---|---|
| Estados `PENDIENTE` y `RECIBIDA` | Se añade `RECHAZADA` |
| `PUT /admin/donations/:id/project` con `{ projectId }` | `POST /admin/donations/:id/allocations` con `{ projectId, amountXlm }` |
| Un `projectId` por donación | `programId` y lista de repartos; el resto es "Sin asignar" |
| Historial de reasignaciones | Fuera del MVP (HU-28) |
| Solo `POST .../received` | También `unconfirm` y `reject` (no monetarias) |
| Dinero en el proyecto "Donación monetaria" | "Donación monetaria" es el programa; los proyectos son los seis destinos |
| Tres usos del dinero en el tablero público | Seis proyectos con su monto repartido y el aviso de que lo declara la fundación |
| Certificado sin `ANULADO` | Se añade `ANULADO` |
