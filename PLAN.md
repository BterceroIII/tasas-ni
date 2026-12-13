# Plan de desarrollo: API de datos públicos del BCN

Estado: **aprobado**. Fase 1 terminada: solo existe la base, sin módulos.
El qué y el por qué están en [NEGOCIO.md](NEGOCIO.md).

## Cómo seguir este plan

1. Hacer los pasos en orden. Cada fase deja algo que funciona.
2. Marcar un paso solo cuando se cumple su "Listo cuando".
3. Hacer un commit por paso.
4. Si un paso tarda el doble de lo estimado, parar y revisar el alcance.

Los módulos se crean juntos, uno por uno: se acuerda el paso, se implementa y se
revisa antes de seguir.

Quién hace cada paso: **Tú** = pieza reservada o acción manual. **Claude** = lo
implementa y tú lo revisas.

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

### PDF diario: hay dos problemas

1. **El nombre `tipcambDDMMYY.pdf` ya no es confiable.** El ejemplo de las
   referencias (`tipcamb230925.pdf`) responde 404. Los buscadores muestran que en
   2026 la ruta es otra:
   `/sites/default/files/estadisticas/tipo-de-cambio/2026/Abril/17-abr-26.pdf`.
2. **El sitio bloquea clientes automáticos.** Tras unas pocas peticiones
   respondió con un captcha de Radware y **HTTP 200**. Un 200 no prueba que se
   recibió un PDF. El servicio SOAP está en otro servidor y no bloqueó.

**Sin verificar:** no pude abrir ningún PDF diario. Según los buscadores, las
columnas son moneda, símbolo, compra y venta. El símbolo no siempre es el código
ISO (el yen aparece como `YEN`, no `JPY`). Falta confirmar si cada moneda se
cotiza como dólares por unidad o unidades por dólar.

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

- Generar solo el backend. El frontend está fuera de alcance.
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
  tamaño, ruta y fecha de descarga. Único por clave y hash.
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
- [ ] **0.2 Tú.** Descargar con el navegador 6 a 8 PDFs diarios: recientes, de
  varios meses, uno posterior a un feriado y uno de 2025 si existe.
  *Listo cuando:* los archivos están guardados y anotaste la URL de cada uno.
  Ver "PDFs de muestra" al final.
- [ ] **0.3 Tú.** Abrir la página del servicio web y guardar el acuerdo vigente.
- [ ] **0.4 Claude.** Documentar el formato real del PDF: columnas, símbolos,
  sentido de la cotización y diferencias entre fechas.
  *Listo cuando:* hay una tabla de símbolo a código ISO sin dudas abiertas.

### Fase 1. Base del proyecto (2 h)

- [x] **1.1 Claude.** Crear el proyecto solo con backend y mover `NEGOCIO.md` y
  `PLAN.md` a él.
- [x] **1.2 Claude.** Quitar autenticación, correos y usuarios.
- [x] **1.3 Claude.** Poner en Swagger el aviso de servicio no oficial. *RF-15*
  *Listo cuando:* la app arranca, los tests pasan y Swagger muestra el aviso.

### Fase 2. Documentos y series (5 h)

- [ ] **2.1 Claude.** Crear los cuatro modelos y su migración. *RF-06, RF-07*
- [ ] **2.2 Claude.** Guardar documentos detrás de la interfaz `DocumentStorage`,
  con una implementación en disco. *RF-02, RNF-14*
- [ ] **2.3 Claude.** Versionar un documento cuando cambia su hash. *RF-05*
- [ ] **2.4 Claude.** Guardar observaciones en una transacción: sin cambios no
  escribe nada, y con un valor distinto crea una revisión. *RF-03, RF-08*
  *Listo cuando:* los tests cubren dato nuevo, repetido y corregido.

### Fase 3. Tipo de cambio oficial (7 h)

- [ ] **3.1 Claude.** Definir la interfaz del cliente SOAP, guardar respuestas
  reales como fixtures y escribir los tests que deben pasar.
- [ ] **3.2 Tú.** Escribir el cliente SOAP y su parser: certificado intermedio,
  tiempo máximo, tamaño máximo y entidades XML desactivadas. *RNF-01, RNF-03*
  *Listo cuando:* pasan los tests de mes completo, mes vacío, XML con entidad
  externa, valor `0` y respuesta que no es XML.
- [ ] **3.3 Claude.** Crear el flujo de ingesta con registro de cada ejecución.
  *RF-04*
- [ ] **3.4 Claude.** Cargar el histórico desde 2012, con una pausa entre
  peticiones y posibilidad de reanudar. *RNF-08*
  *Listo cuando:* hay un valor por cada día desde el 1 de enero de 2012, sin
  huecos, y una segunda carga agrega 0 registros.
- [ ] **3.5 Claude.** Programar la actualización diaria en hora de Managua. Pide
  desde el mes del último dato, para recuperar días con la app apagada. *RF-01*

### Fase 4. API pública (6 h)

- [ ] **4.1 Claude.** `GET /exchange-rates/official/latest`, `/official/:date` y
  `/official?from=&to=`. *RF-09*
- [ ] **4.2 Claude.** `GET /series?category=` y
  `/series/:code/observations?from=&to=`. *RF-11, RF-12*
- [ ] **4.3 Claude.** `GET /documents/:id` con URL, hash, versión y fecha. *RF-13*
- [ ] **4.4 Claude.** `GET /series/:code/observations.csv`. *RF-14*
- [ ] **4.5 Claude.** Validar fechas, códigos y rangos, con errores consistentes.
  *RF-16, RNF-04, RNF-05*
- [ ] **4.6 Claude.** Incluir en cada respuesta la fuente, el documento y el aviso
  de servicio no oficial.
  *Listo cuando:* los e2e cubren cada endpoint, y desde una tasa se llega a su
  documento y su hash.

**Punto de control:** aquí el nivel 1 está terminado y ya se puede mostrar.

### Fase 5. Otras monedas desde el PDF (8 h)

- [ ] **5.1 Claude.** Extraer el texto del PDF en un proceso aislado, con límites
  de tamaño, tiempo y memoria. Comprobar que el archivo empieza con `%PDF`.
  *RNF-02*
- [ ] **5.2 Claude.** Definir la interfaz del parser y escribir sus tests con los
  PDFs reales de la fase 0. *RNF-10*
- [ ] **5.3 Tú.** Escribir el parser de líneas: nombre, símbolo, compra y venta.
  *Listo cuando:* pasan los tests de día normal, formato anterior, moneda
  desconocida y línea incompleta.
- [ ] **5.4 Claude.** Importar los PDFs de una carpeta local. *RF-01*
- [ ] **5.5 Claude.** Intentar la descarga diaria, solo en dominios permitidos. Un
  404 es `NO_PUBLICATION` y un captcha es `BLOCKED`. *RNF-03, RNF-08*
- [ ] **5.6 Claude.** Cargar el histórico acordado en D2.
- [ ] **5.7 Claude.** `GET /exchange-rates/currencies/:code/:date` y
  `/currencies/:code?from=&to=`. *RF-10*
  *Listo cuando:* un PDF corrupto queda registrado como `FAILED` y la API sigue
  respondiendo.

### Fase 6. Administración (3 h)

- [ ] **6.1 Claude.** Proteger las rutas de administración según D3.
- [ ] **6.2 Claude.** `GET /admin/ingestion-runs` con filtros por fuente y estado.
  *RF-17*
- [ ] **6.3 Claude.** `POST /admin/ingestion-runs` para lanzar una ingesta. Impide
  dos ejecuciones simultáneas de la misma fuente. *RF-01*

### Fase 7. Cierre del MVP (3 h)

- [ ] **7.1 Tú y Claude.** Escribir los ADR: modelo de series, revisiones,
  almacenamiento, certificado del SOAP y manejo del bloqueo.
- [ ] **7.2 Claude.** Escribir el modelo de amenazas. *RNF-07*
- [ ] **7.3 Tú.** Escribir el README como caso de estudio. Claude revisa.
- [ ] **7.4 Tú.** Recorrer los criterios de aceptación de `NEGOCIO.md` en una
  instalación limpia.

### Fase 8. Informe trimestral (opcional, después del MVP)

Planificar aparte cuando se apruebe el MVP. Cubre *RF-18* y es la única parte con
IA. Hay que decidir el modelo, porque *RNF-13* exige correr en local y sin pagos.

## 6. Riesgos

| Riesgo | Qué hacer |
|---|---|
| El sitio del BCN sigue bloqueando | El nivel 2 funciona con PDFs importados a mano |
| Cambia otra vez la ruta o el formato del PDF | Fallar con un error claro, guardar el original y agregar un fixture |
| Se renueva el certificado del SOAP en enero | Error que nombre la causa y pasos para actualizar el intermedio |
| El BCN suspende el SOAP | La API sigue sirviendo lo guardado |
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

## 8. PDFs de muestra (paso 0.2)

Lista oficial: https://www.bcn.gob.ni/monedas-internacionales-con-relacion-al-usd-dolar

Los enlaces salen de buscadores. Nadie los ha abierto todavía para este proyecto.

| Fecha | Por qué sirve | Enlace |
|---|---|---|
| 26 ene 2026 | Formato actual | https://www.bcn.gob.ni/sites/default/files/estadisticas/tipo-de-cambio/2026/Enero/26-ene-26.pdf |
| 17 abr 2026 | Formato actual | https://www.bcn.gob.ni/sites/default/files/estadisticas/tipo-de-cambio/2026/Abril/17-abr-26.pdf |
| 4 ago 2026 | Formato actual | https://www.bcn.gob.ni/sites/default/files/estadisticas/tipo-de-cambio/2026/Agosto/04-ago-26.pdf |
| Nov o dic 2026 | El más reciente | Elegir uno en la lista oficial |
| 21 abr 2025 | Después de Semana Santa | https://www.bcn.gob.ni/publicaciones/tipo-de-cambio-al-21-de-abril-de-2025 |
| 23 may 2025 | Nombre anterior | https://www.bcn.gob.ni/publicaciones/tipo-de-cambio-al-23-de-mayo-de-2025 |
| 21 ene 2025 | Nombre anterior, enlace directo | https://www.bcn.gob.ni/sites/default/files/documentos/tipcamb210125.pdf |
