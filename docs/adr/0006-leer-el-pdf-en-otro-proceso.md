# 0006. Leer cada PDF en un proceso aparte

Estado: aceptada, 13 de diciembre de 2026.

## Contexto

Un PDF es entrada no confiable. Puede estar dañado, no terminar nunca o pedir mucha
memoria. En una prueba, un PDF de 470 KB llegó a usar 1,1 GB.

## Decisión

Un proceso de Node.js separado recibe el PDF y devuelve su texto. Sus límites son:

| Límite | Valor | Documento real |
|---|---|---|
| Tamaño | 512 KB | unos 130 KB |
| Tiempo | 15 s | menos de 0,2 s |
| Memoria | 400 MB | unos 100 MB |
| Texto de salida | 256 KB | unos 2 KB |

`--max-old-space-size` no basta, porque no cuenta los datos descomprimidos. Un hilo
del proceso hijo mide la memoria total y lo termina si pasa el límite.

El lector de líneas es estricto: una fila con formato desconocido rechaza el
documento completo. Un valor equivocado es peor que un valor ausente.

## Consecuencias

- Un PDF malicioso termina solo su proceso. La API sigue respondiendo.
- Cada PDF tarda unos 0,1 s más por el arranque del proceso.
- Si el BCN cambia el formato, la ingesta falla con la fila que no reconoció.
