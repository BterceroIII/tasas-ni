# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Principal: contador o analista en Nicaragua.** No sabe programar. Necesita la
tasa de una fecha, a veces de hace años, para contabilidad, auditoría o contratos.
Busca el valor, convierte un monto o descarga la serie en CSV para su hoja de
cálculo.

Secundarios:

- **Desarrollador:** explora los datos antes de integrar la API en su sistema.
- **Administrador (el autor):** revisa qué se descargó, qué falló y por qué, e
  inicia ingestas. Usa la API, no la app web.

El proyecto también es una pieza de portafolio.

## Product Purpose

El Banco Central de Nicaragua (BCN) publica los tipos de cambio en un servicio SOAP
y en un PDF diario. Quien los necesita copia números a mano. Tasas NI descarga esas
fuentes, guarda los originales y muestra los valores en una API y en esta app web.

Tiene éxito cuando un contador encuentra la tasa de una fecha, sabe de qué documento
salió y se la lleva a su trabajo sin copiarla de un PDF.

## Positioning

Cada valor lleva a su documento de origen del BCN, con dirección, versión y hash
SHA-256.

La tasa oficial es fija desde el 1 de enero de 2024 (C$ 36.6243 por dólar). Por eso
el valor del producto está en el histórico y en la confianza, no en la tasa del día.

## Operating Context

- El usuario trabaja con hojas de cálculo, libros contables y contratos con fecha.
- El BCN publica las otras monedas solo en días hábiles. No hay datos de fines de
  semana ni feriados.
- La tasa oficial tiene valor todos los días desde el 1 de enero de 2012.
- Las cargas automáticas corren cada día a las 10:00 de Managua.

## Capabilities and Constraints

Páginas actuales: tasa por fecha con conversor e histórico, monedas con compra y
venta, series con CSV y documento de origen.

- La app solo lee datos. No pide la clave de administración.
- La acción más usada es copiar la tasa de una fecha de otro año. Por eso la tasa lleva
  el color de acento y su botón de copiar es el principal.
- Hay 39 monedas además del dólar. Su histórico se carga por partes y tiene huecos.
  La interfaz muestra un hueco como hueco y nunca inventa valores intermedios.
- Cada moneda tiene su unidad: el euro va en dólares por euro, y el yen en yenes por
  dólar.
- Los valores de compra y venta son informativos. No son precios sugeridos.
- El BCN publica las otras monedas frente al dólar. Su valor en córdobas es un
  cálculo con la compra y el tipo oficial. La app muestra los dos factores, cada uno
  con su documento.
- El rango máximo de una consulta es 5 años. El CSV trae la serie completa.
- Fuera de alcance: cuentas de usuario, pagos, predicciones, análisis o
  interpretación de los datos, tasas de bancos comerciales, notificaciones.

Decidido el 13 de diciembre de 2026: **la app se publicará.** Hoy solo funciona en
local. Queda sin decidir la dirección y el servicio donde se publicará. Vite hace de proxy
solo en local.

## Brand Commitments

- **Nombre:** Tasas NI.
- **Independencia:** proyecto no oficial y sin afiliación con el BCN. Sin logos ni
  nombres que sugieran lo contrario. El aviso está en la descripción de la página y en
  la API. El autor quitó el pie de página que lo mostraba en pantalla.
- **Tema:** el de tweakcn que eligió el autor
  (`tweakcn.com/r/themes/cmnfqba56000104la8fufb2f1`), con la fuente Inter, en claro
  y oscuro. Los ajustes de contraste están en `src/index.css`.
- **Color de acento:** amarillo resaltador, `#FFE100`. Lo eligió el autor en lugar del
  índigo del tema, después de probar el magenta. Marca la tasa como un resaltador
  sobre papel. Va solo en la tasa, la página activa, el día elegido y los gráficos, y
  en oscuro también en el foco. Es siempre un fondo con texto oscuro: sobre blanco no
  sirve como texto ni como línea. Los botones y los enlaces van en tinta oscura, o en
  blanco en el tema oscuro.
- **Idioma:** textos de la interfaz en español.

## Evidence on Hand

Carga real del 13 de diciembre de 2026:

- Tipo oficial: 5479 días, de 2012 a 2026, sin huecos.
- Otras monedas: del 4 de agosto al 11 de diciembre de 2026, 90 días hábiles.
- Originales del BCN guardados con su hash.

No hay usuarios, testimonios, métricas de uso ni casos de clientes. No inventarlos.

## Product Principles

1. **El origen acompaña al dato.** Todo valor enlaza a su documento.
2. **La fecha es la pregunta.** El usuario casi siempre llega con una fecha en mente.
3. **Un dato que falta se dice.** La app explica por qué no hay valor y no lo rellena.
4. **La unidad siempre está a la vista.** Un valor sin unidad lleva a un error
   contable.
5. **Sin conocimientos técnicos.** Un contador entiende cada página sin saber qué es
   una API.

## Accessibility & Inclusion

Requisito: WCAG 2.2 nivel AA, en tema claro y oscuro. Incluye contraste, uso completo
con teclado y lector de pantalla. Cada gráfico tiene una alternativa en texto o tabla.

Excepción que pidió el autor el 13 de diciembre de 2026: el borde de los campos es
claro y tiene menos de 3:1. Cada campo conserva su etiqueta visible y un indicador de
foco de 3:1 o más.
