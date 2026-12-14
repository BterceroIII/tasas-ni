# Modelo de amenazas

Alcance: la app en local, niveles 1 y 2. Última revisión: 13 de diciembre de 2026.

## Qué se protege

1. **La exactitud de los datos.** Es lo más importante: alguien puede usarlos en
   contabilidad.
2. **La disponibilidad de la API.**
3. **La clave de administración y la base de datos.**

No hay datos personales ni cuentas de usuario.

## De dónde viene la entrada no confiable

- Respuestas del SOAP y del sitio del BCN.
- PDFs de la carpeta de importación.
- Parámetros de la API pública.

## Amenazas y mitigaciones

| Amenaza | Mitigación | Dónde |
|---|---|---|
| Alguien altera los datos en la red | TLS siempre verificado, con el intermedio correcto | `bcn-http.client.ts` |
| La app se usa para llamar a otros servidores (SSRF) | Solo HTTPS y dos hosts permitidos. No sigue redirecciones. La API solo acepta fechas, nunca URLs | `bcn-http.client.ts` |
| XML con entidades externas o expansivas (XXE) | Rechazo de todo DTD, y entidades desactivadas en el parser | `official-rate.parser.ts` |
| Respuesta enorme o que no termina | 5 MB y 30 segundos por petición | `bcn-http.client.ts` |
| PDF dañado o malicioso | Proceso aparte con límites, sin variables de entorno | `pdf-text.extractor.ts` |
| Datos falsos por un cambio de formato | Lectores estrictos: fila, fecha o unidad inesperada rechaza el documento | parsers, `series.service.ts` |
| Un captcha se toma como dato o como feriado | Comprobación de `%PDF` y estado `BLOCKED` | `bcn-pdf.client.ts` |
| El `0` del SOAP se toma como tasa | No se usa `RecuperaTC_Dia`, y un valor de 0 se rechaza | `official-rate.parser.ts` |
| Cambio silencioso de un dato publicado | Versiones por hash y revisiones | `documents`, `series` |
| Inyección SQL | Consultas con Prisma, sin SQL a mano, y parámetros validados | `repositories/`, `dto/` |
| Abuso de la API pública | Límite por IP, rango máximo de 5 años | `app.module.ts`, `series.service.ts` |
| Alguien lanza ingestas | Clave en la cabecera `X-Admin-Key`, comparada en tiempo constante. Sin clave configurada, nadie entra | `admin-key.guard.ts` |
| La clave de administración queda en el navegador | La app web la guarda solo en memoria. Al recargar hay que escribirla otra vez | `apps/frontend/src/features/ingestion` |
| Otro sitio web lanza ingestas desde el navegador | CORS solo permite `GET` y `HEAD`. La app web llega a la API por el proxy de Vite, en el mismo origen | `app.setup.ts`, `vite.config.ts` |
| Se filtran rutas internas | Las respuestas usan DTOs con campos elegidos. Los errores 500 no muestran detalle | `dto/`, `all-exception.filter.ts` |
| Un secreto llega al repositorio | `.env` ignorado, y ejemplo sin clave | `.gitignore`, `.env.example` |

## Riesgos que se aceptan

- **El BCN es la única fuente.** Si el BCN publica un valor
  equivocado, la API lo muestra. La trazabilidad permite encontrarlo.
- **La carpeta de importación confía en quien copia los archivos.** Un PDF falso con
  el formato correcto se aceptaría. Su URL de origen queda como `file:<nombre>`.
- **`TRUST_PROXY=1` supone un proxy delante.** Sin proxy, un cliente puede inventar
  su IP con `X-Forwarded-For` y evitar el límite por IP. Si la app se expone
  directamente, usar `TRUST_PROXY=0`.
- **El límite de peticiones y el bloqueo de ingestas viven en memoria.** Sirven para
  una sola instancia.
- **El proxy de Vite es solo para local.** Si la app web se publica, hace falta un
  servidor que entregue `dist` y reenvíe `/api` por HTTPS.
- **El CSV entrega la serie completa.** Con 15 años son unos 320 KB.
