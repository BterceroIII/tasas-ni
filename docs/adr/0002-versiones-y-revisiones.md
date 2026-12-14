# 0002. Nunca sobrescribir: versiones y revisiones

Estado: aceptada, 13 de diciembre de 2026.

## Contexto

El BCN puede reemplazar un documento o corregir un valor. Una ingesta puede
repetirse o detenerse a la mitad.

## Decisión

- Cada documento tiene una clave lógica (`soap:2012-01`, `pdf:2026-08-04`). Un hash
  SHA-256 distinto al de la última versión crea una versión nueva.
- Cada valor distinto al vigente crea una revisión nueva. Un valor igual no
  escribe nada.
- El valor vigente es el de mayor revisión.
- El original se guarda **antes** de leerlo. Si el formato cambió, el archivo queda
  disponible para investigar.

## Consecuencias

- Repetir una ingesta agrega 0 registros.
- Si la lectura falla después de guardar el original, la siguiente ejecución
  completa las observaciones.
- El hash se compara solo con la última versión. Si un documento vuelve a un
  contenido anterior, eso también queda registrado.
- La API muestra solo el valor vigente y su número de revisión. Los valores
  anteriores se consultan en la base de datos.
