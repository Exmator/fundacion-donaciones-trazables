# Arquitectura

## Visión general

DonaClaro no tiene backend ni base de datos. La **blockchain de Stellar es la fuente de verdad**: el formulario escribe pagos en ella y el tablero los lee de vuelta.

```
Donante
  │  elige programa + monto
  ▼
Página de donación (React)
  │  construye transacción: payment + Memo.text(código)
  ▼
Freighter (wallet del donante firma)
  │
  ▼
Stellar testnet ──► cuenta de la fundación
                        │
                        ▼
              Horizon: /accounts/{fundación}/payments?join=transactions
                        │
                        ▼
              Tablero público (agrupa por memo)
```

## Componentes

### 1. Configuración de programas (`src/programs.js`)

Lista de programas con `code` (memo), `name` y `description`. Es la única fuente para el formulario y para el tablero.

### 2. Formulario de donación

1. El donante conecta Freighter y se verifica que esté en testnet.
2. Elige programa y monto; se valida que el monto sea positivo.
3. Se carga la cuenta del donante desde Horizon y se construye una transacción con una operación `payment` hacia la fundación y `Memo.text(program.code)`.
4. Freighter firma; la app envía la transacción a Horizon.
5. Se muestra el **hash** y un enlace al explorador.

### 3. Tablero público

1. Consulta `/accounts/{fundación}/payments?join=transactions&order=desc`.
2. Filtra las operaciones tipo `payment` cuyo destino es la fundación (pagos entrantes) y en el activo nativo (XLM).
3. Lee `transaction.memo` y lo asocia a un programa; si no coincide, va a **Sin clasificar**.
4. Calcula total general, total por programa y lista de últimas donaciones.
5. Se mantiene actualizado con `.stream()` de Horizon.

## Decisiones de diseño

| Decisión | Motivo |
|---|---|
| Sin contrato inteligente | El reto no lo requiere; un pago con memo basta y es auditable |
| Sin backend | Menos piezas que fallen en la demo; la red guarda los datos |
| Memo como código corto | El memo de texto admite solo 28 bytes |
| Solo XLM en el MVP | Simplifica la agrupación; USDC queda en el roadmap |
| Sin datos personales | El memo es público; solo lleva el código del programa |

## Limitaciones conocidas

- Quien envíe solo puede escribir uno de los memos establecidos.
- Horizon de testnet puede reiniciarse periódicamente (el historial de testnet no es permanente).
- Los montos están en XLM de testnet, sin valor real.

## Seguridad

- La clave secreta de la fundación nunca se incluye en el repositorio ni en la aplicación.
- Las claves públicas y URLs se configuran por variables de entorno.
- El tablero es de solo lectura.
