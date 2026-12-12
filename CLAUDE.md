# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado del repo

Repo nuevo y vacío: aún no hay código, stack, ni comandos de build/test/lint. Cuando se defina el stack, agregar aquí los comandos (instalar, correr, test individual, lint) y la arquitectura real. No inventar comandos antes de que existan.

## Contexto del evento

- **Evento:** "Raíz: construye para donar" (Raíz × JaveBlockchain, BAF × Stellar), Stellar Builder Day Colombia. Fuente: https://www.thebafnetwork.com/hackathons/co/raiz
- **Fechas:** presencial sábado 12 dic 2026 en la Pontificia Universidad Javeriana (Bogotá). Los commits cuentan desde sáb 12 dic 8:00 am hasta dom 13 dic 11:59 pm.
- **Fundación:** de niñez y salud (el nombre no aparece en la página; la presenta en la apertura, 8:30 am).
- **Nuestro reto:** **Reto 1 (Principiante): Donaciones trazables.** Pregunta guía: "¿Cómo ve el donante en qué termina su aporte?"

## Reto 1: Donaciones trazables

Alcance según la página del evento:
- Una **página web** donde el donante envía dinero a la cuenta de la fundación, indicando el **programa** en el **memo** del pago.
- Un **dashboard público** que lee esos pagos y muestra cuánto dinero entró y para qué.
- **No se requiere smart contract.**
- La página no da dataset, API, SDK ni código base. Solo nombra **Stellar testnet**. El stack lo decide el equipo.

**Definición de MVP (todos los retos):** el flujo principal funciona de punta a punta en **Stellar testnet**, **sin dinero real** y **sin datos de niños ni pacientes**. Se entrega como **repositorio público** y se muestra en una **demo de 5 minutos**.

## Rúbrica del jurado (100 pts)

- 35: Utilidad para la fundación
- 30: Demo funcional sobre Stellar testnet
- 20: Viabilidad de continuidad
- 15: Claridad del pitch

Demo: 5 min + 2 min de preguntas del jurado. Premios: 1.º USDC 75, 2.º USDC 45, 3.º USDC 30.

## Reglas de commits (afectan cómo se trabaja en git)

Hay una meta global de 130 commits entre todos los equipos; al alcanzarla se libera una donación de USDC 200 a la fundación. Solo cuentan los commits que cumplen **todo** esto:

- Van a la rama **main** (rama principal) del repo público del equipo. Cada integrante debe ser colaborador y haber aceptado la invitación.
- **Mensaje:** mínimo 4 palabras y distinto en cada commit. Formato recomendado `tipo: descripción` (feat, fix, docs, test, refactor). Ej.: `feat: formulario de donación con monto en pesos`. No cuentan `update`, `wip`, `Update README.md`, ni mensajes repetidos.
- **Cambio de código:** al menos 10 líneas añadidas + borradas por la persona. No cuentan lockfiles, `node_modules`, builds, archivos generados, imágenes, ni cambios solo de espacios/líneas en blanco.
- **Ritmo:** el commit de una persona cuenta máximo una vez cada 5 minutos por repo. Agrupar cambios pequeños en un commit con sentido (ej. modelo + endpoint + pantalla + prueba).
- Los merges y bots no cuentan.

Implicación: hacer commits pequeños pero significativos directamente en `main`, con mensajes descriptivos en español o inglés, sin dividir artificialmente un mismo cambio.

## Equipo

Equipos de 5 personas; cada integrante agrega su ficha de perfil al repo del equipo en el primer commit. Hay 6 equipos presenciales.
