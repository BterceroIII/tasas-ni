# 0003. Almacenamiento y tareas detrás de interfaces

Estado: aceptada, 13 de diciembre de 2026.

## Contexto

El proyecto corre en local y sin servicios de pago. Los requisitos piden poder
cambiar el almacenamiento y el disparador de tareas por servicios en la nube.

## Decisión

- `DocumentStorage` guarda y lee archivos. La versión local usa el disco y el hash
  como nombre de archivo.
- `TaskScheduler` programa una tarea. La versión local usa `cron` dentro de la app,
  en hora de Managua.
- Los services dependen de la clase abstracta. El módulo elige la implementación.

## Consecuencias

- Para usar S3 o un programador externo se escribe una clase y se cambia una línea
  del módulo.
- Con el programador local, la tarea solo corre si la app está encendida. Al
  volver, el SOAP recupera los días perdidos. Para los PDFs hay que pedir el rango.
- El bloqueo contra ejecuciones simultáneas vive en memoria. Con más de una
  instancia hay que moverlo a la base de datos.
