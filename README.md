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

| Dirección | Qué es |
|---|---|
| http://localhost:8080 | Donar |
| http://localhost:8080/transparencia | Tablero público |
| http://localhost:8080/admin | Tablero privado (datos ficticios: `admin@fundacion.test` / `demo1234`) |
| http://localhost:8025 | Bandeja de correo de prueba (Mailpit) |

Respaldo sin navegador, con un pago real en testnet: `npm run demo:donate`.

Para sacar el PDF del último certificado:

```bash
docker compose exec -e OUT=/data/certificado.pdf api npm run certificate:export
docker compose cp api:/data/certificado.pdf .
```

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
