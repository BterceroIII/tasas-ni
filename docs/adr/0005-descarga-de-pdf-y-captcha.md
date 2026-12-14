# 0005. Detenerse ante el captcha

Estado: aceptada, 13 de diciembre de 2026.

## Contexto

El sitio del BCN muestra un captcha después de varias peticiones seguidas. Lo envía
con HTTP 200 y una página HTML, así que parece una respuesta correcta.

## Decisión

- Solo un 404 significa que no hubo publicación (`NO_PUBLICATION`).
- Un 200 vale solo si el archivo empieza con `%PDF`.
- Cualquier otra respuesta por debajo de 500 es un bloqueo (`BLOCKED`). La ingesta
  se detiene y no reintenta.
- Entre descargas hay 15 segundos de pausa. Un rango no vuelve a pedir lo que ya
  está guardado.
- Como alternativa, los PDFs descargados con el navegador se importan desde una
  carpeta.

## Consecuencias

- El proyecto no evade la protección del sitio.
- Un bloqueo nunca se registra como un día sin publicación.
- La carga de varios meses necesita varias ejecuciones o la carpeta de
  importación.
