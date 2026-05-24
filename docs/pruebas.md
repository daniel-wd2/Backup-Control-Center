# Pruebas basicas

## Prueba 1: levantar contenedores

Comando:

```bash
docker compose up -d --build
```

Resultado esperado:

Frontend, backend y PostgreSQL quedan activos.

Nota:

Adminer queda como servicio opcional mediante perfil:

```bash
docker compose --profile admin-tools up -d adminer
```

## Prueba 2: comprobar contenedores

Comando:

```bash
docker ps
```

Resultado esperado:

Aparecen los servicios activos.

## Prueba 3: comprobar API

Comando:

```bash
curl http://localhost:3000/backup-jobs
```

Resultado esperado:

Devuelve un listado de tareas de backup.

## Prueba 4: crear tarea de backup

Comando:

```bash
curl -X POST http://localhost:3000/backup-jobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Backup documentos prueba",
    "description": "Copia de seguridad de documentos ficticios",
    "sourcePath": "/app/test-data/documentos",
    "destinationPath": "/app/backups",
    "enabled": true
  }'
```

Resultado esperado:

La API devuelve la tarea creada.

## Prueba 5: ejecutar backup

Comando:

```bash
curl -X POST http://localhost:3000/backup-jobs/1/run
```

Resultado esperado:

Se genera un archivo `.zip` y se registra la ejecucion como `COMPLETADO`.

## Prueba 6: consultar historial

Comando:

```bash
curl http://localhost:3000/backup-runs
```

Resultado esperado:

Aparece la ejecucion del backup con estado, tamano, fecha y duracion.

## Prueba 7: consultar logs

Comando:

```bash
curl http://localhost:3000/backup-runs/1/logs
```

Resultado esperado:

Devuelve los logs del proceso de backup.

## Prueba 8: verificar backup

Comando:

```bash
curl -X POST http://localhost:3000/backup-runs/1/verify
```

Resultado esperado:

El sistema comprueba si el archivo existe y cambia el estado a `VERIFICADO` si todo esta correcto.

## Prueba 9: revisar logs del contenedor backend

Comando:

```bash
docker logs backend-backup-control
```

Resultado esperado:

Se ven mensajes relacionados con la ejecucion del backup.

## Prueba 10: comprobar frontend

URL:

```text
http://localhost:4200
```

Resultado esperado:

Se muestra el dashboard con tareas, estados e historial.

## Prueba 11: probar notificacion de Telegram

Comando:

```bash
curl -X POST http://localhost:3000/notifications/test-telegram
```

Resultado esperado:

Si Telegram esta configurado, el bot envia un mensaje de prueba al chat configurado.

## Prueba 12: ejecutar backup y recibir Telegram

Comando:

```bash
curl -X POST http://localhost:3000/backup-jobs/1/run
```

Resultado esperado:

Ademas de generar el backup, el bot envia una notificacion indicando si el backup ha empezado, terminado correctamente o fallado.

## Observaciones

- Si Telegram no esta configurado, el resultado esperado es que la API siga funcionando y deje constancia en logs.
- Los ZIPs se generan en `backend/backups/`.
- Las rutas de prueba incluidas evitan tocar carpetas reales del sistema.
