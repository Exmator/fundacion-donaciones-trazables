# DonaClaro

Proyecto del **Reto 1 (Principiante)** de *Raíz: construye para donar* (BAF × Stellar × JaveBlockchain), Stellar Builder Day Colombia, 12 de diciembre de 2026, Bogotá.


> El problema

La fundación Semillas de Amor se apoya de las donaciones monetarias y en especie para brindar el acompañamiento y apoyo a los niños de La Calera que están adscritos a este programa de acompañamiento. Sin embargo, rara vez puede comprobar cuánto llegó y en qué se usó, sin mencionar que gasta tiempo armando reportes de transparencia a mano.

> ¿Cómo ve el donante en qué termina su aporte?

## Qué es

Una aplicación web para que los donantes envíen dinero a una fundación de niñez y salud, indicando a qué programa va su aporte, y un **dashboard público** que muestra cuánto ha entrado y para qué. Todo sobre **Stellar testnet** (sin dinero real ni datos de niños o pacientes).

## Alcance del MVP

- Página de donación: el donante paga a la cuenta de la fundación y el programa queda registrado en el **memo** del pago.
- Dashboard público: lee los pagos de la cuenta y muestra totales y destino por programa.
- Sin smart contract.

## Cómo correr la demo

Necesitas Docker Desktop y, para pagar desde el navegador, la extensión [Freighter](https://www.freighter.app) en **Test Net** con una cuenta fondeada por Friendbot.

```bash
cp .env.example .env
npm install && npm run testnet:account   # crea la cuenta de la fundación; pega la clave en .env
docker compose up --build -d
```

Antes de levantarlo define en `.env` `ADMIN_EMAIL` y `ADMIN_PASSWORD` (una contraseña propia): sin ellas nadie puede entrar al tablero privado.

| Dirección | Qué es |
|---|---|
| http://localhost:8080 | Donar |
| http://localhost:8080/transparencia | Tablero público |
| http://localhost:8080/admin | Tablero privado (ingresa con `ADMIN_EMAIL` y `ADMIN_PASSWORD`) |
| http://localhost:8025 | Bandeja de correo de prueba (Mailpit) |

Para cargar donantes y donaciones ficticios con pagos reales en testnet (con la base sin donaciones): `npm run demo:seed`.

Respaldo sin navegador, con un pago real en testnet: `npm run demo:donate`.

Para sacar el PDF del último certificado:

```bash
docker compose exec -e OUT=/data/certificado.pdf api npm run certificate:export
docker compose cp api:/data/certificado.pdf .
```

## Enlace público para la demo

Con la aplicación levantada, [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) da un enlace gratuito `https://….trycloudflare.com` para abrirla desde otro computador:

```powershell
docker compose --profile publico up -d                       # enciende el enlace
docker compose logs tunnel | Select-String trycloudflare     # muestra la dirección
docker compose --profile publico rm -sf tunnel               # lo apaga
```

- Solo se publican la web y la API. La bandeja de correo queda en tu computador; el donante descarga su certificado desde la pantalla.
- El computador debe seguir encendido. Al reiniciar el túnel cambia la dirección.
- Es un servicio para pruebas, sin garantía de disponibilidad. Usa una contraseña de administrador propia antes de encenderlo y apágalo al terminar.
- Ingresa a `/admin` antes de compartir el enlace: cinco claves erradas de cualquiera bloquean los ingresos nuevos por un minuto.

## Guion de la demo (5 minutos)

1. **El problema (30 s):** el donante no sabe en qué termina su aporte.
2. **Donar (1 min 30 s):** en http://localhost:8080 llena los datos y paga con Freighter en Test Net. Muestra el memo y el hash.
3. **Certificado (30 s):** abre el correo en http://localhost:8025 con el PDF adjunto.
4. **Administrar (1 min):** en `/admin` ingresa, reparte la donación entre proyectos y muestra los donantes.
5. **Transparencia (1 min):** en `/transparencia` muestra el total leído de la cadena, cuánto va a cada proyecto, lo que falta por repartir y el enlace al explorador.
6. **Cierre (30 s):** qué sigue para la fundación.

Deja donaciones repartidas antes de presentar. Un reparto no se puede deshacer.

## Límites del MVP

- El total público sale de la cadena y el reparto lo declara la fundación. Un pago hecho fuera de la aplicación, una base de datos borrada o un cambio de cuenta hacen que las dos cifras no sumen lo mismo.
- Solo se registran donaciones en dinero (XLM).
- Todavía no se pide confirmación antes de guardar un reparto.
- Las sesiones del administrador se pierden al reiniciar la API.

## Criterios del jurado

| Puntos | Criterio |
|---|---|
| 35 | Utilidad para la fundación |
| 30 | Demo funcional sobre Stellar testnet |
| 20 | Viabilidad de continuidad |
| 15 | Claridad del pitch |

Demo de 5 minutos + 2 de preguntas.

## ¿Cuál es la lógica?

1. El donante elige un **programa** (en el MVP, "Donación monetaria") y un monto.
2. Firma el pago con su wallet. El código del programa viaja en el memo y el donante recibe un certificado.
3. El administrador reparte cada donación entre los **proyectos** del programa: seguridad social, salarios, servicios y arriendo, otros costos, servicios adicionales y tangibles.
4. El tablero público muestra el total leído de Horizon, cuánto va a cada proyecto y cuánto está sin asignar.

## Funcionalidades

- Formulario de donación con programa y monto
- Firma con la wallet del donante (Freighter)
- Hash de la transacción y enlace al explorador tras donar
- Certificado de donación en PDF enviado por correo
- Tablero público: total recibido, montos por proyecto y últimas donaciones (solo wallet acortada)
- Tablero privado: donantes, estados, certificados y reparto por proyectos

## Programas y códigos de memo

El memo de texto de Stellar admite máximo 28 bytes. Lleva el código del programa y un código único de la donación, sin datos personales.

| Código | Programa | Ejemplo de memo |
|---|---|---|
| `DM` | Donación monetaria | `DM-7F3K9Q2A` |

Los pagos cuyo memo no coincida con ningún código se muestran como "Sin clasificar".

## Documentación

- [Historias de usuario](docs/historias-de-usuario/README.md)
- [Arquitectura](docs/ARQUITECTURA.md)
- [Integración de los tableros](docs/TABLEROS-INTEGRACION.md)
- [Pendientes por definir con la fundación](docs/PENDIENTES-FUNDACION.md)

## Equipo

- Nicolás Algarra
- Sara Pulgarín
- Laura Hernández

## Enlaces

- Evento: https://www.thebafnetwork.com/hackathons/co/raiz

## Pitch demo
https://www.youtube.com/watch?v=fFUCY9MMJcg 
