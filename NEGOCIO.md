# Proyecto: API de datos públicos del Banco Central de Nicaragua

> **Para Claude Code:** este documento describe el *qué* y el *por qué* del proyecto. La configuración técnica del repositorio ya existe, así que no la cambies ni propongas otro stack. Antes de escribir código, lee este documento completo, revisa la configuración actual y entrega un **plan de desarrollo** con fases, tareas y dudas abiertas para aprobarlo.

---

## 1. Propósito

Es un proyecto **pequeño y de aprendizaje**. El objetivo principal **no** es crear un producto comercial. Es:

1. Reforzar el dominio de mi stack backend en un caso real: ingesta de datos, modelado, API, jobs programados, pruebas y seguridad.
2. Practicar integraciones con fuentes externas reales e imperfectas: un servicio SOAP y documentos PDF.
3. Tener un proyecto terminado, bien documentado y defendible para mi portafolio (btercero.dev).

Debe poder terminarse en **2 a 3 semanas de trabajo a tiempo parcial**. Si una decisión hace crecer el proyecto más allá de eso, hay que preguntarme antes de seguir.

---

## 2. Contexto de negocio

El Banco Central de Nicaragua (BCN) publica información económica útil, pero en formatos poco amigables para sistemas:

- **Tipo de cambio oficial córdoba/dólar.** Se consulta en un servicio web SOAP con histórico diario y mensual desde el 1 de enero de 2012.
  - Desde el 1 de enero de 2024 el deslizamiento cambiario es 0%, así que la tasa oficial está fija en **36.6243 C$/USD**. Ya está anunciada igual para 2026 y 2027.
  - Por eso el valor del dato está en el **histórico** (contabilidad, auditoría, contratos anteriores) y en la **confiabilidad**, no en la tasa del día.
- **Tipos de cambio de otras monedas frente al dólar** (EUR, MXN, CRC, JPY, etc.). Vienen en un PDF diario con nombre predecible (`tipcambDDMMYY.pdf`) y valores de compra y venta. El BCN aclara que son **informativos** y que no son precios sugeridos.
- **Informe trimestral de Sistemas y Servicios de Pagos.** Es un PDF de unas 45 páginas con tablas sobre transferencias, tarjetas, dinero electrónico, canales de pago, etc. Los números precisos están en las tablas; los gráficos casi nunca muestran los valores.

**El problema:** quien necesita estos datos en un sistema (un desarrollador, un analista, un contador con hojas de cálculo) tiene que descargar PDFs a mano, copiar números o integrar un SOAP antiguo. No existe una API moderna, documentada y con trazabilidad.

**La propuesta:** un servicio que descarga esas fuentes automáticamente, guarda los originales, normaliza los datos y los expone en una **API REST de solo lectura**. Cada dato debe poder responder **de qué documento salió**.

**Aclaración importante:** es un proyecto **independiente y no oficial**. No debe usar logos ni nombres que sugieran afiliación con el BCN, y la API debe indicarlo en su documentación y en sus respuestas.

---

## 3. Usuarios

- **Desarrollador** que necesita el histórico del tipo de cambio o de otras monedas para su sistema.
- **Analista o contador** que consulta series históricas y las exporta a CSV.
- **Yo (administrador):** necesito ver qué se descargó, qué falló y por qué.

---

## 4. Alcance por niveles

El proyecto avanza por niveles de dificultad. **Los niveles 1 y 2 son el MVP.** El nivel 3 es opcional y se hace solo si el MVP está terminado.

### Nivel 1: tipo de cambio oficial (MVP)
- Cargar el histórico completo del tipo de cambio oficial USD/NIO desde 2012 usando el servicio web del BCN.
- Actualizarlo automáticamente una vez al día.
- Consultar por fecha, por rango de fechas y el último valor disponible.

### Nivel 2: otras monedas desde el PDF diario (MVP)
- Descargar el PDF diario de tipos de cambio de otras monedas.
- Extraer por cada moneda: nombre, código ISO, compra y venta.
- Manejar días sin publicación (fines de semana y feriados) sin generar errores falsos.
- Cargar un histórico razonable hacia atrás. El rango exacto se define en el plan.

### Nivel 3: informe trimestral de pagos (opcional)
- Procesar **solo las tablas resumen** del informe: valor y volumen por sistema de pago, por instrumento y por canal (tablas I-1, II-1 y III-1).
- La extracción puede ser asistida por IA, con una regla: **la IA propone y el código valida**. Toda tabla extraída pasa por validaciones automáticas (sumas que cuadran con los totales, porcentajes de variación recalculados, unidades consistentes). Si falla, queda marcada para revisión y **no** se publica.
- Los anexos estadísticos (AE-1 a AE-20) quedan **fuera** de esta versión.

---

## 5. Requerimientos funcionales

### Ingesta
- **RF-01.** Descargar cada fuente con una tarea programada y también poder dispararla manualmente.
- **RF-02.** Guardar cada documento original tal como se descargó, con fecha de descarga, URL de origen y su hash SHA-256.
- **RF-03.** Que la ingesta sea **idempotente**: volver a procesar el mismo documento no duplica datos.
- **RF-04.** Registrar cada ejecución (fuente, inicio, fin, estado, registros nuevos, error si lo hubo).
- **RF-05.** Si un documento ya procesado cambia (hash distinto), guardar la nueva versión y registrar el cambio. Nunca sobrescribir en silencio.

### Datos
- **RF-06.** Modelar los datos como **series** (código, nombre, unidad, frecuencia) con **observaciones** (periodo, valor).
- **RF-07.** Cada observación debe referenciar su documento de origen y, cuando aplique, la página y la tabla.
- **RF-08.** Conservar las revisiones: si el BCN corrige un dato publicado antes, se guardan el valor anterior y el nuevo.

### API pública (solo lectura)
- **RF-09.** Tipo de cambio oficial USD/NIO: último valor, por fecha y por rango.
- **RF-10.** Otras monedas: por moneda y fecha, y por rango.
- **RF-11.** Catálogo de series disponibles, con filtro por categoría.
- **RF-12.** Observaciones de una serie por rango de periodos.
- **RF-13.** Consultar un documento de origen (trazabilidad: "este dato salió de aquí").
- **RF-14.** Exportar observaciones a CSV.
- **RF-15.** Documentación interactiva de la API (OpenAPI), con el aviso de que no es un servicio oficial.
- **RF-16.** Respuestas de error claras y consistentes (fecha inválida, serie inexistente, rango demasiado grande).

### Administración
- **RF-17.** Consultar el historial de ejecuciones de ingesta y sus errores.
- **RF-18.** Ver los elementos marcados para revisión manual (aplica al nivel 3).

---

## 6. Requerimientos no funcionales

### Seguridad (prioridad alta)
- **RNF-01.** El parser XML de las respuestas SOAP debe tener las entidades externas desactivadas (protección contra XXE).
- **RNF-02.** Los PDFs se tratan como **entrada no confiable**: límites de tamaño, de tiempo de procesamiento y de memoria. Un PDF corrupto no debe tumbar el servicio.
- **RNF-03.** Solo se descargan URLs de una lista permitida de dominios del BCN. Nada de URLs construidas a partir de entrada de usuarios.
- **RNF-04.** Validación estricta de todos los parámetros de la API (fechas, rangos, códigos).
- **RNF-05.** Rate limiting básico en la API pública.
- **RNF-06.** Ningún secreto en el repositorio. Se incluye un archivo de ejemplo de variables de entorno sin valores reales.
- **RNF-07.** Un **modelo de amenazas** breve en la documentación: qué se puede atacar y cómo se mitiga.

### Buen ciudadano con la fuente
- **RNF-08.** Descargas espaciadas, con un User-Agent que identifique el proyecto y caché para no pedir dos veces lo mismo.
- **RNF-09.** Antes de automatizar el servicio web, revisar el acuerdo de uso de servicios web del BCN y documentar lo que diga.

### Calidad
- **RNF-10.** Pruebas unitarias para los parsers con documentos reales guardados como fixtures (incluidos casos raros: feriados, monedas nuevas, formatos que cambian).
- **RNF-11.** Pruebas de integración de la API.
- **RNF-12.** Logs estructurados en la ingesta.
- **RNF-13.** El proyecto debe correr **completamente en local**, sin servicios de pago.
- **RNF-14.** El almacenamiento de documentos y el disparador de tareas deben estar detrás de interfaces, para poder cambiar después la implementación local por una en la nube sin tocar la lógica de negocio.

---

## 7. Fuera de alcance

Para mantener el proyecto pequeño, **no** se incluye:

- Usuarios, registro, login ni claves de API por usuario.
- Planes de pago, facturación o cualquier monetización.
- ~~Frontend o dashboard visual.~~ Se agregó el 13 de diciembre de 2026, después del MVP: una app web que muestra lo que entrega la API.
- Despliegue en la nube o infraestructura de producción.
- Anexos estadísticos del informe trimestral, otras publicaciones del BCN u otras instituciones (bolsa, superintendencia, etc.).
- Tasas de compra/venta de bancos comerciales.
- Notificaciones, webhooks o alertas.
- Predicciones, análisis o interpretación de los datos.

Si algo de esta lista parece necesario, se propone y se discute; no se implementa por iniciativa propia.

---

## 8. Entregables

1. Código funcionando en local con los niveles 1 y 2 (y el 3 si hubo tiempo).
2. README como **caso de estudio**: problema, arquitectura (diagrama), decisiones y por qué, desafíos, resultados y próximos pasos.
3. Carpeta de decisiones de arquitectura (ADRs) con las decisiones relevantes.
4. Modelo de amenazas.
5. Documentación OpenAPI.
6. Suite de pruebas pasando.

---

## 9. Criterios de aceptación del MVP

- [x] El histórico del tipo de cambio oficial desde 2012 está cargado y es consultable.
- [x] La ingesta diaria corre sola y deja registro de cada ejecución.
- [x] Ejecutar dos veces la misma ingesta no duplica datos.
- [x] Las otras monedas del PDF diario se consultan por fecha y por rango.
- [x] Cualquier dato de la API puede rastrearse hasta su documento original y su hash.
- [x] Un PDF corrupto o inesperado genera un error registrado, no una caída del servicio.
- [x] La documentación OpenAPI está disponible e indica que el servicio no es oficial.
- [x] Las pruebas de los parsers usan documentos reales del BCN.

---

## 10. Forma de trabajo

- **Plan primero.** La primera entrega es un plan de desarrollo con fases, tareas pequeñas, riesgos y preguntas abiertas. No se escribe código hasta aprobarlo.
- **No inventar formatos.** Los formatos del SOAP y de los PDFs se verifican contra documentos reales del BCN antes de escribir parsers. Si algo no se puede verificar, se pregunta.
- **Piezas reservadas para mí.** Quiero escribir a mano, como práctica, **el cliente del servicio SOAP** y **el parser de líneas del PDF diario**. Para esas piezas, define la interfaz, prepara las pruebas que deben pasar y déjame la implementación.
- **Cambios pequeños y revisables**, con commits claros.
- **Ante la duda sobre el alcance, preguntar.**

---

## 11. Referencias

- Informe de Sistemas y Servicios de Pagos, III Trimestre 2025: https://www.bcn.gob.ni/sites/default/files/2026-02/Informe%20de%20Sistemas%20y%20Servicios%20de%20Pagos%20en%20Nicaragua%2C%20III%20Trimestre%202025.pdf
- Anuncio del servicio web de tipo de cambio (2012): https://www.bcn.gob.ni/sites/default/files/noticias/BCN%20Servicio%20Web%20Tipo%20de%20Cambio.pdf
- Ejemplo de PDF diario de otras monedas: https://www.bcn.gob.ni/sites/default/files/documentos/tipcamb230925.pdf
- Deslizamiento cambiario al 0% (preguntas frecuentes): https://bcn.gob.ni/sites/default/files/aviso_preguntas_reducci%C3%B3n_tasa_deslizamiento.pdf
- Tipo de cambio oficial para 2026: https://www.bcn.gob.ni/sites/default/files/noticias/notas_prensa/2025/np_tcdeslizamineto201025.pdf
- Proyecto existente similar (solo tipo de cambio, como referencia): https://github.com/jugnicaragua/exchange-rate-service

**Pendiente de encontrar:** la descripción técnica del servicio web SOAP y el acuerdo de uso de servicios web del BCN, que según el anuncio están publicados en bcn.gob.ni.
