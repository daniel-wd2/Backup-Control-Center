# Endpoints

## GET /backup-jobs

Descripcion:

Lista todas las tareas de backup.

Respuesta esperada:

```json
[
  {
    "id": 1,
    "name": "Backup documentos",
    "sourcePath": "/app/test-data/documentos",
    "destinationPath": "/app/backups",
    "enabled": true
  }
]
```

## GET /backup-jobs/:id

Descripcion:

Obtiene el detalle de una tarea, incluyendo sus ultimas ejecuciones.

Respuesta esperada:

```json
{
  "id": 1,
  "name": "Backup documentos",
  "runs": []
}
```

## POST /backup-jobs

Descripcion:

Crea una nueva tarea de backup.

Body de ejemplo:

```json
{
  "name": "Backup documentos prueba",
  "description": "Copia de seguridad de documentos ficticios",
  "sourcePath": "/app/test-data/documentos",
  "destinationPath": "/app/backups",
  "enabled": true
}
```

Respuesta esperada:

```json
{
  "id": 6,
  "name": "Backup documentos prueba",
  "enabled": true
}
```

## PATCH /backup-jobs/:id

Descripcion:

Edita nombre, descripcion, rutas o estado de una tarea.

Body de ejemplo:

```json
{
  "enabled": false
}
```

Respuesta esperada:

```json
{
  "id": 1,
  "enabled": false
}
```

## DELETE /backup-jobs/:id

Descripcion:

Elimina una tarea y sus relaciones asociadas.

Respuesta esperada:

```json
{
  "message": "Tarea de backup 1 eliminada correctamente."
}
```

## POST /backup-jobs/:id/run

Descripcion:

Ejecuta manualmente una tarea de backup.

Respuesta esperada:

```json
{
  "id": 12,
  "backupJobId": 1,
  "status": "COMPLETADO",
  "fileName": "backup-documentos-2026-05-22-1035.zip",
  "sizeBytes": 10240,
  "durationSeconds": 3
}
```

## GET /backup-runs

Descripcion:

Lista ejecuciones. Acepta filtros opcionales:

- `status`
- `backupJobId`
- `order`

Respuesta esperada:

```json
[
  {
    "id": 12,
    "status": "COMPLETADO",
    "backupJob": {
      "id": 1,
      "name": "Backup documentos"
    }
  }
]
```

## GET /backup-runs/:id

Descripcion:

Obtiene una ejecucion concreta con detalle ampliado.

Respuesta esperada:

```json
{
  "id": 12,
  "status": "COMPLETADO",
  "checksum": "sha256...",
  "errorMessage": null
}
```

## GET /backup-runs/:id/logs

Descripcion:

Devuelve los logs asociados a una ejecucion.

Respuesta esperada:

```json
[
  {
    "id": 1,
    "level": "INFO",
    "message": "Iniciando backup"
  }
]
```

## POST /backup-runs/:id/verify

Descripcion:

Verifica si el ZIP existe, si coincide su tamano y si el checksum sigue siendo valido.

Respuesta esperada:

```json
{
  "id": 12,
  "status": "VERIFICADO"
}
```

## GET /backup-runs/:id/download

Descripcion:

Descarga el archivo ZIP de una ejecucion concreta.

Respuesta esperada:

Archivo binario `.zip`.

## GET /backup-stats/summary

Descripcion:

Devuelve el resumen del dashboard.

Respuesta esperada:

```json
{
  "totalJobs": 5,
  "activeJobs": 4,
  "totalRuns": 3,
  "completedRuns": 2,
  "failedRuns": 1,
  "runningRuns": 0,
  "totalSizeBytes": 20480,
  "telegram": {
    "enabled": false,
    "configured": false,
    "requested": false
  }
}
```

## POST /notifications/test-telegram

Descripcion:

Lanza una notificacion de prueba a Telegram si la integracion esta configurada.

Respuesta esperada:

```json
{
  "sent": false,
  "reason": "Telegram desactivado, se omite notificacion."
}
```

## Notas

- Swagger documenta y permite probar todos los endpoints en `http://localhost:3000/api`.
- Las validaciones rechazan rutas fuera de `/app/test-data` y `/app/backups`.
- Si Telegram falla, la API responde y el backup continua.
