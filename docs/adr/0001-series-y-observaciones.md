# 0001. Guardar los datos como series y observaciones

Estado: aceptada, 13 de diciembre de 2026.

## Contexto

Las fuentes publican datos distintos: una tasa oficial, y 39 monedas con compra y
venta. El BCN puede agregar o quitar monedas en cualquier momento.

## Decisión

- Una `Series` tiene código, nombre, unidad, frecuencia y categoría.
- Una `Observation` tiene periodo, valor, revisión y documento de origen.
- Compra y venta son dos series: `FX_EUR_BUY` y `FX_EUR_SELL`.
- La unidad guarda el sentido de la cotización: `USD por EUR` o `JPY por USD`.
- Los valores son `Decimal(18,4)`, con los 4 decimales de la fuente. La API los
  entrega como texto.

## Consecuencias

- Una moneda nueva no necesita migración.
- Si la unidad de una serie cambia, la ingesta falla. Así no se mezclan `1.15` y
  `0.87` en la misma serie.
- Leer una moneda con compra y venta necesita dos consultas. `exchange-rates` las
  une para quien usa la API.
