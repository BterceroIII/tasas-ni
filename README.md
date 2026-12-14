# Tasas NI

API REST de solo lectura con los tipos de cambio que publica el Banco Central de
Nicaragua (BCN). Cada valor dice de qué documento salió.

> Proyecto independiente y no oficial. No está afiliado al BCN, que es la fuente de
> los datos. Los valores son informativos.

## El problema

El BCN publica datos útiles en formatos difíciles de usar desde un sistema. El tipo
de cambio oficial está en un servicio SOAP. Las demás monedas están en un PDF
diario. Quien los necesita copia números a mano o integra un servicio antiguo.

Este proyecto descarga esas fuentes, guarda los originales, normaliza los valores y
los entrega en JSON o CSV.

```bash
curl localhost:4000/api/v1/exchange-rates/currencies/EUR/2026-12-11
```

```json
{
  "code": "EUR",
  "date": "2026-12-11",
  "unit": "USD por EUR",
  "buy": "1.0806",
  "sell": "1.0807",
  "documentId": "e188b9eb-2e7c-471e-8e38-c41533e30d25"
}
```

Con `documentId` se consulta el original: URL, hash SHA-256, versión y fecha de
descarga.

## Arquitectura

```mermaid
flowchart LR
  soap[SOAP del BCN] --> client[Descarga segura]
  web[PDF diario del BCN] --> client
  folder[Carpeta de PDFs] --> ingestion
  task[Tarea diaria o administrador] --> ingestion[Ingesta]
  client --> ingestion
  ingestion --> files[(Originales en disco)]
  ingestion --> parsers[Lectores de XML y PDF]
  parsers --> db[(PostgreSQL)]
  db --> api[API REST]
```

| Módulo | Qué hace |
|---|---|
| `bcn-soap` | Cliente SOAP y lector del XML |
| `bcn-pdf` | Descarga, extracción aislada y lector del PDF |
| `ingestion` | Ejecuciones, tarea diaria y administración |
| `documents` | Originales, hash y versiones |
| `series` | Series, observaciones, revisiones y CSV |
| `exchange-rates` | Consultas directas de tasas |

Stack: NestJS 11, Prisma 7, PostgreSQL 17 y Jest, en un monorepo pnpm.

## Decisiones

- [Series y observaciones](docs/adr/0001-series-y-observaciones.md): una moneda
  nueva no necesita migración.
- [Versiones y revisiones](docs/adr/0002-versiones-y-revisiones.md): nunca se
  sobrescribe un dato.
- [Almacenamiento y tareas detrás de interfaces](docs/adr/0003-interfaces-de-almacenamiento-y-tareas.md)
- [Certificado del servicio SOAP](docs/adr/0004-certificado-del-servicio-soap.md):
  la verificación TLS siempre está activa.
- [Detenerse ante el captcha](docs/adr/0005-descarga-de-pdf-y-captcha.md)
- [Leer el PDF en otro proceso](docs/adr/0006-leer-el-pdf-en-otro-proceso.md)

Además: [modelo de amenazas](docs/threat-model.md) y
[uso de las fuentes](docs/uso-de-las-fuentes.md).

## Desafíos

- **El SOAP responde `0` cuando no hay dato.** Parece una tasa válida. Se usa solo
  la consulta por mes, que devuelve una lista vacía.
- **El servidor envía un certificado equivocado.** Se agregó el intermedio correcto,
  en vez de desactivar la verificación.
- **El captcha llega con HTTP 200.** Se comprueba el contenido, no solo el estado.
- **El sentido de la cotización cambia.** El euro va en dólares por euro, y el yen en
  yenes por dólar. Cada serie guarda su unidad.
- **Un PDF puede repetir un valor de otro día.** El nombre de la fila trae la fecha
  real. Esa fila se omite, para no inventar un dato.
- **Un PDF de 470 KB puede ocupar 1,1 GB de memoria.** Se lee en un proceso que se
  termina al pasar de 400 MB.

## Resultados

Carga real del 13 de diciembre de 2026:

| Dato | Valor |
|---|---|
| Tipo de cambio oficial | 5479 días, de 2012 a 2026, sin huecos |
| Tiempo de esa carga | 3 min 22 s |
| Otras monedas | 39, en 22 documentos (11 de noviembre a 11 de diciembre de 2026) |
| Registros nuevos al repetir la carga | 0 |
| Tests | 34 unitarios y 10 e2e |

Los lectores se prueban con respuestas y PDFs reales del BCN.

## Cómo usarlo

Requisitos: Node.js 22 o superior, pnpm y Docker con Compose.

1. Preparar el proyecto:

   ```bash
   cp apps/backend/.env.example apps/backend/.env
   pnpm install
   pnpm db:up
   pnpm db:migrate:deploy
   ```

2. Escribir una clave en `ADMIN_API_KEY`, dentro de `apps/backend/.env`. Se puede
   crear con `openssl rand -hex 32`.
3. Iniciar la app con `pnpm dev`.
4. Abrir la documentación en http://localhost:4000/api/v1/docs.
5. Cargar los datos. La primera carga del SOAP trae todo desde 2012:

   ```bash
   curl -X POST localhost:4000/api/v1/admin/ingestion-runs \
     -H "X-Admin-Key: <clave>" -H "Content-Type: application/json" \
     -d '{"source":"BCN_SOAP"}'
   ```

| `source` | Qué carga |
|---|---|
| `BCN_SOAP` | Tipo de cambio oficial, desde el último mes guardado |
| `BCN_DAILY_PDF` | Otras monedas. Acepta `from` y `to`, hasta 31 días de 2026 en adelante |
| `LOCAL_PDF_FOLDER` | PDFs copiados a `IMPORT_DIR`. Sirve si el sitio muestra el captcha |

Las dos primeras corren solas cada día a las 10:00 de Managua, si la app está
encendida. El horario se cambia con `INGESTION_CRON`.

### Comandos

| Comando | Qué hace |
|---|---|
| `pnpm test:changed` | Tests unitarios de lo que cambió |
| `pnpm test` | Todos los tests unitarios |
| `pnpm test:e2e` | Tests de la API completa con PostgreSQL |
| `pnpm --filter backend lint` | Revisa y corrige el estilo |
| `pnpm --filter backend prisma:migrate --name <nombre>` | Crea una migración |

## Próximos pasos

- Cargar el resto de 2026.
- Leer las tablas resumen del informe trimestral de pagos, con IA que propone y
  código que valida.

El alcance completo está en [NEGOCIO.md](NEGOCIO.md) y el avance en
[PLAN.md](PLAN.md).
