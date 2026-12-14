# Uso de las fuentes del BCN

Este documento cubre el requisito RNF-09.

## Servicio web del tipo de cambio

El acuerdo revisado está en la página 2 del
[anuncio de 2012](https://www.bcn.gob.ni/sites/default/files/noticias/BCN%20Servicio%20Web%20Tipo%20de%20Cambio.pdf).
En resumen:

- El servicio es gratuito. Quien lo usa acepta el acuerdo.
- Hay que citar al BCN como fuente.
- La información no es oficial ni infalible.
- El BCN puede suspender el servicio y no da soporte.

**Pendiente:** no se comprobó si hay una versión más reciente en
`https://www.bcn.gob.ni/servicio-web-tipo-de-cambio`. Revisarla con el navegador
antes de publicar el servicio.

## Cómo cumple el proyecto

| Punto | Qué hace |
|---|---|
| Citar la fuente | Cabecera `X-Data-Source` en cada respuesta, y Swagger |
| No sugerir afiliación | Cabecera `X-Disclaimer`, y un nombre sin "BCN" |
| No cargar el servidor | 1 segundo entre meses del SOAP y 15 entre PDFs |
| Identificarse | `User-Agent` propio. Se cambia con `BCN_USER_AGENT` |
| No pedir dos veces lo mismo | El SOAP pide desde el mes del último dato. Un rango de PDFs omite los guardados |
| Respetar el bloqueo | Se detiene ante un captcha. Ver [ADR 0005](adr/0005-descarga-de-pdf-y-captcha.md) |
