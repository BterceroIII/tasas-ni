# Plan de desarrollo: API de datos públicos del BCN

Estado: **MVP terminado** el 13 de diciembre de 2026 (fases 1 a 7), más la app web de la
fase 9. Quedan el paso 0.3 y la fase 8, que es opcional.
El qué y el por qué están en [NEGOCIO.md](NEGOCIO.md).

## Cómo seguir este plan

1. Hacer los pasos en orden. Cada fase deja algo que funciona.
2. Marcar un paso solo cuando se cumple su "Listo cuando".
3. Hacer un commit por paso.
4. Si un paso tarda el doble de lo estimado, parar y revisar el alcance.

Modo de trabajo: en la fase 2 tú escribiste los services y controllers de
`documents` y `series`, y Claude el resto. El 13 de diciembre de 2026 pediste a
Claude terminar el proyecto. Por eso las piezas marcadas **Tú** desde la fase 3
las escribió Claude, incluidos el cliente SOAP y el parser del PDF.

## 1. Lo que ya está verificado (13 de diciembre de 2026)

### Servicio SOAP: funciona

- URL: `https://servicios.bcn.gob.ni/Tc_Servicio/ServicioTC.asmx`. El WSDL
  (`?WSDL`) es la descripción técnica que faltaba.
- `RecuperaTC_Mes(Ano, Mes)` devuelve todos los días del mes:
  `<Tc><Fecha>2012-01-01</Fecha><Valor>22.9797</Valor>...</Tc>`.
- `RecuperaTC_Dia(Ano, Mes, Dia)` devuelve un solo número.

| Caso probado | Respuesta |
|---|---|
| Enero 2012 | 31 registros |
| Diciembre 2026 | 31 registros, incluidos días futuros |
| Enero 2027 | Lista vacía, aunque la tasa ya está anunciada |
| Diciembre 2011 y mes 13 | Lista vacía, HTTP 200 |
| Día sin dato o inexistente (30 de febrero) | **`0`**, HTTP 200 |

Conclusiones para el diseño:

- Usar solo `RecuperaTC_Mes`. El `0` de `RecuperaTC_Dia` parece una tasa válida.
- El histórico completo son unas 180 peticiones (15 años × 12 meses).
- Los valores pierden los ceros finales (`22.992`). Guardarlos como decimal.
- **Certificado:** el servidor envía un certificado intermedio equivocado y la
  conexión falla. Con el intermedio correcto de DigiCert, la conexión se
  verifica bien. Nunca desactivar la verificación TLS. El certificado vence el
  30 de enero de 2027, y al renovarlo puede cambiar el intermedio.

### Acuerdo de uso: encontrado

Está en la página 2 del anuncio de 2012 citado en las referencias. Dice que el
servicio es gratuito, que se acepta al usarlo y que se debe citar al BCN como
fuente. También dice que no es información oficial ni infalible, que el BCN puede
suspenderlo y que no da soporte. Falta comprobar si hay una versión más reciente
en `https://www.bcn.gob.ni/servicio-web-tipo-de-cambio`.

### PDF diario: formato confirmado con 7 documentos reales

Están en `apps/backend/test/fixtures/bcn-pdf/`. Van de enero de 2025 a diciembre
de 2026 y todos tienen el mismo formato: una página, 41 monedas, 4 columnas
(moneda, símbolo, compra y venta) y 4 decimales. La fecha y la hora van al pie.

**Rutas**

- 2026: `/sites/default/files/estadisticas/tipo-de-cambio/2026/Agosto/04-ago-26.pdf`
- 2025 (comprobado hasta mayo): `/sites/default/files/documentos/tipcamb230525.pdf`
- Un sábado sin publicación responde 404 con una página HTML.
- El ejemplo de las referencias (`tipcamb230925.pdf`) también responde 404.

**Casos que el parser debe cubrir**

1. La marca `2_/` junto al símbolo indica dólares por unidad de moneda (GBP, EUR,
   AUD, SDR, XSU). Las demás son unidades de moneda por dólar.
2. SDR, CUP, HNL, NIO y XSU no tienen venta. Es normal, no es un error.
3. El nombre puede traer la fecha real del dato: `DERECHO ESPECIAL DE GIRO
   23-ene-26` en el PDF del 26 de enero, y `Sucre 28-jun-19` en todos.
4. La venta puede ser menor que la compra: VEF el 11 de diciembre de 2026
   (936.9735 y 929.4305). No rechazar la fila por eso.
5. Dos símbolos no son el código ISO vigente: `SDR` es `XDR`, y `VEF` fue
   reemplazado por `VES` en 2018. Los demás coinciden.

**Bloqueo:** el sitio mostró un captcha de Radware con HTTP 200 tras varias
peticiones seguidas. Después, 8 peticiones con 15 segundos de pausa funcionaron.
Siempre hay que comprobar que el archivo empieza con `%PDF`.

## 2. Decisiones aceptadas

| # | Pregunta | Decisión |
|---|---|---|
| D1 | ¿Cómo obtener los PDFs si el sitio bloquea? | Importar los que descargues a mano desde una carpeta, e intentar una descarga automática al día. Si aparece el captcha, registrar `BLOCKED` y parar. No evadirlo. No se espera ninguna autorización del BCN |
| D2 | ¿Qué histórico de otras monedas cargar? | Un mes de 2026 para el MVP. Ampliar a todo 2026 solo si la descarga automática funciona |
| D3 | ¿Cómo proteger la administración sin login? | Una sola clave en `.env` (`ADMIN_API_KEY`), enviada en una cabecera |
| D4 | ¿Qué es "último valor disponible"? | El más reciente con fecha menor o igual a hoy en Managua. El SOAP incluye días futuros |
| D5 | ¿Qué rango máximo aceptar? | 5 años en JSON. En CSV, la serie completa |
| D6 | ¿"Logs estructurados" significa JSON? | No. Mantener el formato del proyecto y agregar datos `clave=valor`. La tabla de ejecuciones guarda el detalle |
| D7 | ¿Cómo se llama el proyecto? | `tasas-ni`. Evitar "bcn" en el nombre para no sugerir afiliación |

## 3. Cambios a la base del repositorio

- Generar solo el backend. El frontend llegó después del MVP, en la fase 9.
- Quitar los módulos `auth` y `emails`, el modelo `User` y el seed. `NEGOCIO.md`
  excluye usuarios y login.
- Conservar Swagger, logs, filtro de errores, rate limiting, Docker y tests.
- El límite de 10 tests unitarios por módulo se mantiene. Por eso cada parser
  vive en su propio módulo.

## 4. Diseño

| Módulo | Responsabilidad |
|---|---|
| `documents` | Guardar originales, hash, versiones y consulta de origen |
| `series` | Series, observaciones, revisiones y CSV |
| `exchange-rates` | Endpoints cómodos para tasa oficial y otras monedas |
| `bcn-soap` | Cliente SOAP y parser XML |
| `bcn-pdf` | Extracción de texto y parser de líneas |
| `ingestion` | Ejecuciones, tarea diaria, disparo manual e historial |

**Datos**

- `Document`: fuente, clave lógica (`soap:2012-01`), versión, URL, SHA-256,
  tamaño, ruta y fecha de descarga. Único por clave y versión. El hash se compara
  solo con la última versión: si un documento vuelve a un contenido anterior, eso
  también es un cambio.
- `Series`: código, nombre, unidad, frecuencia y categoría. Compra y venta son dos
  series (`FX_EUR_BUY`, `FX_EUR_SELL`).
- `Observation`: serie, periodo, valor decimal, revisión, documento, página y
  tabla. Única por serie, periodo y revisión. El valor vigente es el de mayor
  revisión.
- `IngestionRun`: fuente, inicio, fin, estado, registros nuevos y error. Estados:
  `RUNNING`, `SUCCESS`, `NO_PUBLICATION`, `BLOCKED`, `FAILED`.

## 5. Paso a paso

Las horas son estimaciones. El MVP suma unas 36 horas.

### Fase 0. Cerrar dudas (2 h)

- [x] **0.1 Tú.** Responder D1 a D7.
- [x] **0.2 Tú.** Descargar con el navegador 6 a 8 PDFs diarios: recientes, de
  varios meses, uno posterior a un feriado y uno de 2025 si existe.
  *Listo cuando:* los archivos están guardados y anotaste la URL de cada uno.
  Ver "PDFs de muestra" al final.
- [ ] **0.3 Tú.** Abrir la página del servicio web y guardar el acuerdo vigente.
- [x] **0.4 Claude.** Documentar el formato real del PDF: columnas, símbolos,
  sentido de la cotización y diferencias entre fechas.
  *Listo cuando:* hay una tabla de símbolo a código ISO sin dudas abiertas.

### Fase 1. Base del proyecto (2 h)

- [x] **1.1 Claude.** Crear el proyecto solo con backend y mover `NEGOCIO.md` y
  `PLAN.md` a él.
- [x] **1.2 Claude.** Quitar autenticación, correos y usuarios.
- [x] **1.3 Claude.** Poner en Swagger el aviso de servicio no oficial. *RF-15*
  *Listo cuando:* la app arranca, los tests pasan y Swagger muestra el aviso.

### Fase 2. Documentos y series (5 h)

- [x] **2.1 Claude.** Crear los cuatro modelos y su migración. *RF-06, RF-07*
- [x] **2.2 Claude.** Guardar documentos detrás de la interfaz `DocumentStorage`,
  con una implementación en disco. *RF-02, RNF-14*
- [x] **2.3 Claude.** Versionar un documento cuando cambia su hash. *RF-05*
- [x] **2.4 Claude.** Guardar observaciones en una transacción: sin cambios no
  escribe nada, y con un valor distinto crea una revisión. *RF-03, RF-08*
  *Listo cuando:* los tests cubren dato nuevo, repetido y corregido.

### Fase 3. Tipo de cambio oficial (7 h)

- [x] **3.1 Claude.** Definir la interfaz del cliente SOAP, guardar respuestas
  reales como fixtures y escribir los tests que deben pasar.
- [x] **3.2 Tú.** Escribir el cliente SOAP y su parser: certificado intermedio,
  tiempo máximo, tamaño máximo y entidades XML desactivadas. *RNF-01, RNF-03*
  *Listo cuando:* pasan los tests de mes completo, mes vacío, XML con entidad
  externa, valor `0` y respuesta que no es XML.
- [x] **3.3 Claude.** Crear el flujo de ingesta con registro de cada ejecución.
  *RF-04*
- [x] **3.4 Claude.** Cargar el histórico desde 2012, con una pausa entre
  peticiones y posibilidad de reanudar. *RNF-08*
  *Listo cuando:* hay un valor por cada día desde el 1 de enero de 2012, sin
  huecos, y una segunda carga agrega 0 registros.
- [x] **3.5 Claude.** Programar la actualización diaria en hora de Managua. Pide
  desde el mes del último dato, para recuperar días con la app apagada. *RF-01*

### Fase 4. API pública (6 h)

- [x] **4.1 Claude.** `GET /exchange-rates/official/latest`, `/official/:date` y
  `/official?from=&to=`. *RF-09*
- [x] **4.2 Claude.** `GET /series?category=` y
  `/series/:code/observations?from=&to=`. *RF-11, RF-12*
- [x] **4.3 Claude.** `GET /documents/:id` con URL, hash, versión y fecha. *RF-13*
- [x] **4.4 Claude.** `GET /series/:code/observations.csv`. *RF-14*
- [x] **4.5 Claude.** Validar fechas, códigos y rangos, con errores consistentes.
  *RF-16, RNF-04, RNF-05*
- [x] **4.6 Claude.** Incluir en cada respuesta la fuente, el documento y el aviso
  de servicio no oficial.
  *Listo cuando:* los e2e cubren cada endpoint, y desde una tasa se llega a su
  documento y su hash.

**Punto de control:** aquí el nivel 1 está terminado y ya se puede mostrar.

### Fase 5. Otras monedas desde el PDF (8 h)

- [x] **5.1 Claude.** Extraer el texto del PDF en un proceso aislado, con límites
  de tamaño, tiempo y memoria. Comprobar que el archivo empieza con `%PDF`.
  *RNF-02*
- [x] **5.2 Claude.** Definir la interfaz del parser y escribir sus tests con los
  PDFs reales de la fase 0. *RNF-10*
- [x] **5.3 Tú.** Escribir el parser de líneas: nombre, símbolo, compra y venta.
  *Listo cuando:* pasan los tests de día normal, formato anterior, moneda
  desconocida y línea incompleta.
- [x] **5.4 Claude.** Importar los PDFs de una carpeta local. *RF-01*
- [x] **5.5 Claude.** Intentar la descarga diaria, solo en dominios permitidos. Un
  404 es `NO_PUBLICATION` y un captcha es `BLOCKED`. *RNF-03, RNF-08*
- [x] **5.6 Claude.** Cargar el histórico acordado en D2.
- [x] **5.7 Claude.** `GET /exchange-rates/currencies/:code/:date` y
  `/currencies/:code?from=&to=`. *RF-10*
  *Listo cuando:* un PDF corrupto queda registrado como `FAILED` y la API sigue
  respondiendo.

### Fase 6. Administración (3 h)

- [x] **6.1 Claude.** Proteger las rutas de administración según D3.
- [x] **6.2 Claude.** `GET /admin/ingestion-runs` con filtros por fuente y estado.
  *RF-17*
- [x] **6.3 Claude.** `POST /admin/ingestion-runs` para lanzar una ingesta. Impide
  dos ejecuciones simultáneas de la misma fuente. *RF-01*

### Fase 7. Cierre del MVP (3 h)

- [x] **7.1 Tú y Claude.** Escribir los ADR: modelo de series, revisiones,
  almacenamiento, certificado del SOAP y manejo del bloqueo.
- [x] **7.2 Claude.** Escribir el modelo de amenazas. *RNF-07*
- [x] **7.3 Tú.** Escribir el README como caso de estudio. Claude revisa.
- [x] **7.4 Tú.** Recorrer los criterios de aceptación de `NEGOCIO.md` en una
  instalación limpia.

### Fase 8. Informe trimestral (opcional, después del MVP)

Planificar aparte cuando se apruebe el MVP. Cubre *RF-18* y es la única parte con
IA. Hay que decidir el modelo, porque *RNF-13* exige correr en local y sin pagos.

### Fase 9. App web (después del MVP)

La pediste el 13 de diciembre de 2026, para ver en pantalla lo que entrega la API.
No cambia el backend.

- [x] **9.1 Claude.** Crear `apps/frontend` con React, Vite, TanStack Router, Zod,
  Tailwind 4 y shadcn/ui.
- [x] **9.2 Claude.** Tipo oficial con conversor e histórico, monedas, series con
  CSV, documento de origen e ingestas.
- [x] **9.3 Claude.** Probar las páginas con datos reales, en tema claro y oscuro,
  y en ancho de móvil.
- [x] **9.4 Claude.** Quitar la página de ingestas, que pediste por no ser útil. La
  administración queda en la API.

### Fase 10. Servidor MCP (unas 9 h)

Un asistente como Claude podrá preguntar por una tasa y recibir el valor con el
documento del BCN que lo respalda. Propuesta del 13 de diciembre de 2026, pendiente
de tu aprobación.

Es una fase para aprender. En cada paso marcado **Tú**, Claude explica primero el
concepto, tú escribes el código y Claude lo revisa. No se pasa al siguiente hasta
que se cumple su "Listo cuando".

**Decisiones propuestas**

| # | Pregunta | Propuesta |
|---|---|---|
| D8 | ¿Qué librería usar? | `@nestjs/mcp`, el módulo oficial de Nest. Permite declarar cada herramienta con un decorador y usar los services que ya existen |
| D9 | ¿Cómo se conecta el asistente? | Por HTTP, en la misma app: `/api/v1/mcp`. No hace falta otro proceso |
| D10 | ¿Qué puede hacer el asistente? | Solo leer. Nunca se publica una herramienta de `/admin` |
| D11 | ¿Quién calcula? | El código. El modelo no convierte montos, porque puede equivocarse |

`@nestjs/mcp` exige Nest 12 y el backend usa Nest 11. Si la actualización falla, la
alternativa es usar el SDK oficial de MCP desde un controller, sin cambiar de Nest.
`@nestjs/ai` no sirve aquí: es para que tu app llame a un modelo. En MCP ocurre lo
contrario, el modelo llama a tu app. Por eso no hay costo de IA y se cumple *RNF-13*.

**Herramientas**

| Nombre | Recibe | Devuelve |
|---|---|---|
| `list_currencies` | Nada | Código y unidad de cada moneda |
| `get_exchange_rate` | Moneda y fecha | Valor publicado, unidad y documento |
| `convert_amount` | Monto, moneda de origen, moneda de destino y fecha | Resultado, tasas usadas y documentos |
| `get_rate_history` | Moneda, desde y hasta (máximo 100 días) | Un valor por día publicado |

**Pasos**

- [ ] **10.1 Claude.** Subir el backend a Nest 12 y TypeScript 6, en un commit
  aparte. En una copia temporal ya compila y pasa el lint. Los tests no arrancan
  todavía: TypeScript 6 pide un `rootDir` explícito en `tsconfig.json`. Jest necesita
  Node 24.9 o superior para cargar Nest 12, y hay que anotarlo en el README.
  *Listo cuando:* pasan los unitarios y los e2e de hoy, y la API responde igual.
- [ ] **10.2 Tú.** Concepto: qué es un servidor, un cliente y una herramienta.
  Registrar `McpModule` en `modules/mcp/`, con nombre, versión e instrucciones que
  digan que el servicio no es oficial.
  *Listo cuando:* MCP Inspector se conecta y muestra una lista vacía.
- [ ] **10.3 Tú.** Concepto: el nombre, la descripción y el esquema son lo único que
  ve el modelo. Escribir `get_exchange_rate` solo para USD, sobre
  `ExchangeRatesService`.
  *Listo cuando:* Inspector devuelve `32.6519` para el 15 de marzo de 2019.
- [ ] **10.4 Claude.** Adaptar las piezas globales. El filtro de errores y
  `ThrottlerGuard` esperan una petición HTTP, y Nest también los ejecuta dentro de
  cada herramienta. Los errores de base de datos no deben llegar al asistente.
  *Listo cuando:* una fecha sin dato devuelve un error que el modelo puede leer, y
  el límite de peticiones sigue activo.
- [ ] **10.5 Tú.** Conectar Claude Code a tu servidor y preguntar por una tasa.
  *Listo cuando:* Claude usa la herramienta y cita el documento.

**Punto de control:** aquí ya tienes un MCP que funciona. Lo demás lo completa.

- [ ] **10.6 Tú.** Agregar las otras monedas a `get_exchange_rate`, y escribir
  `list_currencies` y `get_rate_history`.
  *Listo cuando:* un domingo responde que no hubo publicación y no inventa un valor.
- [ ] **10.7 Tú y Claude.** Concepto: por qué el modelo no calcula. Escribir
  `convert_amount` con `Decimal`, con la misma fórmula que usa la app web.
  *Listo cuando:* los tests cubren una moneda en "USD por EUR", otra en "JPY por
  USD" y una conversión a córdobas, y el resultado coincide con la app web.
- [ ] **10.8 Claude.** Seguridad: revisar los encabezados `Origin` y `Host`, agregar
  el MCP al modelo de amenazas y escribir el e2e del flujo principal.
  *Listo cuando:* una petición desde otro sitio web recibe 403, y la lista de
  herramientas no incluye ninguna de administración.
- [ ] **10.9 Tú y Claude.** Escribir el ADR 0007 y la sección del README con la forma
  de conectarlo. Grabar una demo corta para el portafolio.

Fuera de esta fase: publicar el servidor en internet, login, y los otros dos tipos de
pieza de MCP (recursos y prompts). Claude Code funciona en local. Los conectores de
claude.ai necesitan una dirección pública con HTTPS.

Referencias: [módulo MCP de Nest](https://docs.nestjs.com/mcp/overview),
[tutorial](https://docs.nestjs.com/tutorials/mcp-server),
[migración a Nest 12](https://docs.nestjs.com/migration-guide),
[MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) y
[MCP en Claude Code](https://code.claude.com/docs/en/mcp).

## 6. Riesgos

| Riesgo | Qué hacer |
|---|---|
| El sitio del BCN sigue bloqueando | El nivel 2 funciona con PDFs importados a mano |
| Cambia otra vez la ruta o el formato del PDF | Fallar con un error claro, guardar el original y agregar un fixture |
| Se renueva el certificado del SOAP en enero | Error que nombre la causa y pasos para actualizar el intermedio |
| El BCN suspende el SOAP | La API sigue sirviendo lo guardado |
| `@nestjs/mcp` es muy nuevo (1.0.0, diciembre de 2026) | Fijar la versión. Las herramientas solo llaman a services, así que cambiar de librería toca un módulo |
| El alcance crece | Parar en el punto de control de la fase 4 |

## 7. Comprobación de cobertura

| Requerimiento | Paso | Requerimiento | Paso |
|---|---|---|---|
| RF-01 | 3.5, 5.4, 6.3 | RF-10 | 5.7 |
| RF-02 | 2.2 | RF-11 | 4.2 |
| RF-03 | 2.4 | RF-12 | 4.2 |
| RF-04 | 3.3 | RF-13 | 4.3 |
| RF-05 | 2.3 | RF-14 | 4.4 |
| RF-06 | 2.1 | RF-15 | 1.3 |
| RF-07 | 2.1 | RF-16 | 4.5 |
| RF-08 | 2.4 | RF-17 | 6.2 |
| RF-09 | 4.1 | RF-18 | 8 (opcional) |

## 8. PDFs de muestra

Descargados el 13 de diciembre de 2026. Rutas relativas a
`https://www.bcn.gob.ni/sites/default/files/`.

| Archivo | Ruta de origen | Por qué sirve |
|---|---|---|
| `11-dic-26.pdf` | `estadisticas/tipo-de-cambio/2026/Diciembre/` | El más reciente. Venta menor que compra en VEF |
| `04-ago-26.pdf` | `estadisticas/tipo-de-cambio/2026/Agosto/` | Día normal |
| `17-abr-26.pdf` | `estadisticas/tipo-de-cambio/2026/Abril/` | Día normal |
| `26-ene-26.pdf` | `estadisticas/tipo-de-cambio/2026/Enero/` | Fecha dentro del nombre de SDR |
| `tipcamb230525.pdf` | `documentos/` | Nombre de archivo anterior |
| `tipcamb210425.pdf` | `documentos/` | Después de Semana Santa |
| `tipcamb210125.pdf` | `documentos/` | El más antiguo de la muestra |
