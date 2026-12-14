# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

**DonaClaro**: donaciones trazables sobre **Stellar testnet** para la fundación Semillas de Amor (niños de La Calera). El donante paga con su wallet a la cuenta de la fundación y un tablero público muestra cuánto entró y para qué. Sin smart contract. El equipo trabaja en **español**: código en inglés; textos de interfaz, comentarios, pruebas, docs y commits en español.

## Estado actual

- **Hecho (épicas 1 y 2, HU Must):** registro de donaciones, memo, pago en testnet con Freighter, certificado PDF y envío por correo. API en `src/`, página de donación en `web/src/features/donation/`.
- **Tableros (épicas 3 y 4):** pantallas en `web/src/features/dashboards/` (de otros integrantes), conectadas a la API desde `web/src/dashboards-setup.ts`. El backend de `/admin` y `/public/projects` está en `src/api/`.
- **Falta:** HU-22 (acciones no monetarias y rechazo por el administrador), HU-24 (confirmar antes de repartir) y HU-25 (abrir un proyecto). El estado de cada HU está en `docs/historias-de-usuario/README.md`.

## Comandos

```bash
docker compose up --build -d      # api :3000, web :8080, Mailpit :8025 (requiere .env)
npm test && npm run typecheck     # backend (raíz)
npm test -- memo                  # un solo archivo
cd web && npm test && npm run typecheck && npm run build
npm run dev                       # API sin Docker; en otra terminal: cd web && npm run dev
npm run testnet:account           # crea la cuenta receptora en testnet
npm run demo:donate               # donación real de punta a punta contra la API
npm run demo:seed                 # datos ficticios de la demo (base sin donaciones)
npm run certificate:export        # saca un PDF (en Docker, con OUT=/data/certificado.pdf)
```

No hay linter configurado.

## Documentos

| Documento | Para qué |
|---|---|
| `docs/ARQUITECTURA.md` | diseño objetivo: dominio, puertos, casos de uso, flujo de donación |
| `docs/TABLEROS-INTEGRACION.md` | cómo conectar los tableros y contrato REST del backend |
| `docs/historias-de-usuario/README.md` | estado y prioridad de cada HU (Must = MVP), decisiones D-01 a D-13 |
| `docs/PENDIENTES-FUNDACION.md` | supuestos mientras la fundación no responde |
| `docs/Info Stellar .docx.md` | requisitos del certificado (DIAN) y tratamiento contable |

Las HU cubren más que el reto (certificados, correo, contabilidad). Priorizar el flujo de donación y los tableros de punta a punta.

## Arquitectura

**Idea central:** la cadena prueba que el pago existe; una BD privada guarda lo que no puede ser público (donante, estado, repartos, certificado). Un backend une ambas. Stack decidido: TypeScript, React 18, API en Node, `@stellar/stellar-sdk`, Freighter, SQLite (dev) / PostgreSQL.

**Backend (`src/`):** puertos y adaptadores, `domain/` → `application/` (un caso de uso por acción) → `infrastructure/` y `api/`, compuestos solo en `src/main.ts`. SQLite usa `node:sqlite`; el esquema son migraciones que solo se agregan (`infrastructure/db/database.ts`). Un vigilante cada 15 s confirma pagos desde Horizon y reintenta certificados sin generar o sin enviar. El backend importa los formatos de `web/src/features/dashboards/shared/format` (el Dockerfile copia esa carpeta).

Las rutas `/api/donations` no tienen sesión: el UUID de la donación es la llave y sus respuestas no incluyen datos personales, salvo el PDF de `GET /api/donations/:id/certificate` (lo descarga el donante; el identificador no se publica). `/api/public` tampoco los incluye. `/api/admin` exige sesión (cookie `HttpOnly`, un administrador definido por `ADMIN_EMAIL` y `ADMIN_PASSWORD`, sesiones en memoria).

El backend reutiliza las reglas puras de los tableros solo a través de `src/domain/admin-rules.ts`. Los repartos no se modifican ni se borran; un proyecto con dinero asignado no se desactiva.

**Tableros (construido):** separados para que el diseño visual no toque la lógica.
- `shared/dto` y `*/ports.ts`: contratos.
- `*/model`, `shared/format`: reglas puras, con pruebas.
- `*/adapters`: Horizon (público), REST (privado) y mocks en memoria.
- `*/hooks`: estado y acciones, sin JSX.
- `*/components`: marcado sin estilos; aceptan una prop `render` para reemplazarlo.

`DashboardsProvider` inyecta los adaptadores; los hooks nunca los crean.

Dos fuentes de datos distintas: el tablero **público** lee los pagos directamente de Horizon (total y transacciones, verificables por cualquiera); el **privado** habla con la API REST. Los montos por proyecto salen de la BD, así que son lo declarado por la fundación y la página debe decirlo.

**Flujo de una donación:** se crea `PENDIENTE` con un `memoCode` → Freighter firma un `payment` con `Memo.text(memoCode)` → el backend verifica en Horizon destino, monto y memo (no confía en el cliente) → `RECIBIDA` → certificado PDF por correo → el administrador reparte la donación entre proyectos.

## Sobre los tableros

Las decisiones de `docs/ARQUITECTURA.md` (estado `RECHAZADA`, repartos con montos, seis proyectos) ya están en el código. El historial de reasignaciones queda fuera del MVP.

El adaptador de Horizon todavía no lee memos: cuenta todos los pagos en XLM recibidos, lo cual es intencional para el total.

## Reglas del dominio y detalles que fallan fácil

- Datos personales (nombre, cédula/NIT, correo) **nunca** van on-chain, en el memo ni en endpoints públicos; el donante se ve solo como wallet acortada.
- El memo de texto admite máximo **28 bytes**: código de programa + código único (`DM-7F3K9Q2A`), o "Sin clasificar" si no coincide.
- Solo XLM en el MVP. Sumar montos con `shared/format/stroops` (`BigInt`, target ES2020+), no con `number`.
- El tablero público no tiene metas ni barras de progreso.
- `readDashboardsConfig` aplica los valores por defecto solo si la variable **no existe**: dejarla vacía en `.env` (como viene `VITE_HORIZON_URL` en `.env.example`) produce una cadena vacía. La lista completa de variables está en la guía de integración.
- `VITE_USE_MOCKS=true` permite trabajar sin backend; los datos de ejemplo son ficticios y así deben seguir.

## Contexto del evento

- **Evento:** "Raíz: construye para donar" (BAF × Stellar × JaveBlockchain), Stellar Builder Day Colombia, Universidad Javeriana (Bogotá). Fuente: https://www.thebafnetwork.com/hackathons/co/raiz
- **Reto 1 (Principiante):** "¿Cómo ve el donante en qué termina su aporte?"
- **MVP:** flujo principal de punta a punta en testnet, sin dinero real y sin datos de niños ni pacientes. Repositorio público y demo de 5 minutos + 2 de preguntas.
- **Rúbrica (100):** utilidad para la fundación 35, demo funcional en testnet 30, viabilidad de continuidad 20, claridad del pitch 15.
- **Plazo de commits:** sáb 12 dic 2026 8:00 am a dom 13 dic 11:59 pm.

## Reglas de commits

Hay una meta global de 130 commits entre los equipos que libera una donación a la fundación. Un commit cuenta solo si:

- va a **main** del repo público, hecho por un colaborador que aceptó la invitación;
- tiene mensaje distinto de al menos 4 palabras, idealmente `tipo: descripción` (feat, fix, docs, test, refactor);
- cambia al menos 10 líneas (no cuentan lockfiles, builds, generados, imágenes ni espacios);
- han pasado 5 minutos desde el anterior de la misma persona; no cuentan merges ni bots.

Hacer commits pequeños pero con sentido directamente en `main`, sin dividir artificialmente un cambio. Cada integrante agrega su ficha de perfil al repo en su primer commit.
