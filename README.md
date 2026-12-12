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

## Criterios del jurado

| Puntos | Criterio |
|---|---|
| 35 | Utilidad para la fundación |
| 30 | Demo funcional sobre Stellar testnet |
| 20 | Viabilidad de continuidad |
| 15 | Claridad del pitch |

Demo de 5 minutos + 2 de preguntas.

## ¿Cuál es la lógica?

El donante elige un programa (por ejemplo Educación, Salud, Nutrición) y un monto.
Firma el pago con su wallet. El código del programa viaja en el memo de la transacción. El donante recibe un certificado de donación.
El tablero público lee los pagos recibidos por la cuenta de la fundación en Horizon y los agrupa por programa. 

## Funcionalidades

- Formulario de donación con programa y monto
- Firma con la wallet del donante (Freighter)
- Hash de la transacción y enlace al explorador tras donar
- Tablero: total recibido, total por programa y últimas donaciones
- Actualización en vivo del tablero
- Sección "Sin clasificar" para pagos sin memo válido

## Programas y códigos de memo

El memo de texto de Stellar admite máximo 28 bytes, por eso cada programa usa un código corto (definidos en src/programs.js):

|Código (memo)	| Programa   |
-----------------------------|
|E

Los pagos cuyo memo no coincida con ningún código se muestran como Sin clasificar.

## Equipo

- Nicolás Algarra
- Sara Pulgarín
- Laura Hernández

## Enlaces

- Evento: https://www.thebafnetwork.com/hackathons/co/raiz
