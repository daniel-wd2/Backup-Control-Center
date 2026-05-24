# Backup Control Center

Aplicacion fullstack demo orientada a sistemas, soporte IT y administracion basica de backups. Permite gestionar tareas de copia de seguridad sobre carpetas de prueba internas, ejecutar respaldos ZIP manualmente, almacenar historial en PostgreSQL, consultar logs, verificar archivos generados y lanzar notificaciones opcionales por Telegram.

## Objetivo del caso practico

Este proyecto esta pensado para portfolio, GitHub y LinkedIn, mostrando en una sola demo:

- Angular para frontend administrativo.
- NestJS para API REST estructurada.
- PostgreSQL y Prisma para persistencia.
- Docker Compose para despliegue reproducible.
- Swagger, validaciones y DTOs.
- Backups ZIP seguros sobre carpetas ficticias.
- Logs operativos y verificacion de archivos.
- Integracion opcional con Telegram.

## Stack tecnologico

- Frontend: Angular 21
- Backend: NestJS 11
- Base de datos: PostgreSQL 16
- ORM: Prisma 6
- Contenedores: Docker Compose
- Documentacion API: Swagger
- Validaciones: class-validator
- Compresion ZIP: archiver

## Arquitectura basica

```text
frontend (Angular)
  -> consume API REST

backend (NestJS)
  -> backup-jobs
  -> backup-runs
  -> backup-stats
  -> notifications
  -> prisma/postgresql
  -> filesystem seguro dentro de /app/test-data y /app/backups

postgres
  -> backup_jobs
  -> backup_runs
  -> backup_logs
```

## Estructura

```text
backup-control-center/
├── frontend/
├── backend/
├── docker-compose.yml
├── README.md
├── .gitignore
└── docs/
    ├── pruebas.md
    ├── endpoints.md
    └── mejoras-futuras.md
```

## Funcionalidades principales

- Crear, listar, editar, activar, desactivar y eliminar tareas de backup.
- Ejecutar manualmente una tarea de backup.
- Generar archivos `.zip` a partir de carpetas de prueba internas.
- Guardar historial de ejecuciones con estado, tamano, checksum y duracion.
- Registrar logs por ejecucion con niveles `INFO`, `WARN` y `ERROR`.
- Verificar si un backup existe, si coincide su tamano y si su checksum sigue siendo valido.
- Descargar el archivo ZIP generado desde la API.
- Consultar un dashboard con metricas y estado de Telegram.
- Enviar notificaciones opcionales por Telegram sin romper el flujo si no esta configurado.

## Seguridad de la demo

La aplicacion **no** hace backups del sistema operativo ni accede a carpetas sensibles reales.

Solo se permiten rutas dentro de:

- `/app/test-data`
- `/app/backups`

Esto se valida desde el backend para que la demo sea segura y portable.

## Carpetas de prueba incluidas

```text
backend/
├── test-data/
│   ├── documentos/
│   ├── proyectos/
│   ├── docker-config/
│   ├── compartida/
│   └── logs/
└── backups/
```

## Estados de backup

- `PENDIENTE`
- `EN_EJECUCION`
- `COMPLETADO`
- `COMPLETADO_CON_ADVERTENCIAS`
- `FALLIDO`
- `CANCELADO`
- `VERIFICADO`
- `NO_ENCONTRADO`

## Ejecucion con Docker

### Requisitos

- Docker Desktop o motor Docker compatible
- Docker Compose v2

### Levantar el entorno

```bash
docker compose up -d --build
```

### URLs de acceso

- Frontend: http://localhost:4200
- Backend: http://localhost:3000
- Swagger: http://localhost:3000/api
- Adminer: http://localhost:8080 con `docker compose --profile admin-tools up -d adminer`

## Variables de entorno

Archivo de ejemplo disponible en [backend/.env.example](/c:/Users/danie/Escritorio/Cosas Dani/Backup-Center/backup-control-center/backend/.env.example:1).

Variables principales:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/backup_control_center?schema=public
BACKUP_BASE_PATH=/app
BACKUP_DESTINATION_PATH=/app/backups
PORT=3000
TELEGRAM_ENABLED=false
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

Notas:

- No se incluye ningun `.env` real en el repositorio.
- Si `TELEGRAM_ENABLED=false`, la aplicacion sigue funcionando y solo registra logs informativos.
- En Docker Compose se usan valores seguros por defecto para el entorno demo.

## Endpoints principales

### Backup Jobs

- `GET /backup-jobs`
- `GET /backup-jobs/:id`
- `POST /backup-jobs`
- `PATCH /backup-jobs/:id`
- `DELETE /backup-jobs/:id`
- `POST /backup-jobs/:id/run`

### Backup Runs

- `GET /backup-runs`
- `GET /backup-runs/:id`
- `GET /backup-runs/:id/logs`
- `POST /backup-runs/:id/verify`
- `GET /backup-runs/:id/download`

### Stats

- `GET /backup-stats/summary`

### Notifications

- `POST /notifications/test-telegram`

Mas detalle en [docs/endpoints.md](/c:/Users/danie/Escritorio/Cosas Dani/Backup-Center/backup-control-center/docs/endpoints.md:1).

## Integracion con Telegram

La integracion es opcional. Si no se configura, el backend:

- no lanza excepciones por ello
- no interrumpe backups ni verificaciones
- registra mensajes de aviso en los logs

### Casos en los que envia mensajes

- Backup iniciado
- Backup completado
- Backup fallido
- Backup completado con advertencias
- Backup verificado
- Backup no encontrado
- Notificacion de prueba

### Como crear un bot con BotFather

1. Abre Telegram y busca `@BotFather`.
2. Ejecuta el comando `/newbot`.
3. Asigna un nombre visible y un username unico terminado en `bot`.
4. BotFather devolvera el token del bot.

### Como configurar `TELEGRAM_BOT_TOKEN`

Guarda el token generado por BotFather en:

```env
TELEGRAM_BOT_TOKEN=tu_token_aqui
```

### Como obtener `TELEGRAM_CHAT_ID`

Una forma sencilla:

1. Habla con tu bot desde Telegram.
2. Abre en el navegador:

```text
https://api.telegram.org/botTU_TOKEN/getUpdates
```

3. Localiza el campo `chat.id`.
4. Copia ese valor en:

```env
TELEGRAM_CHAT_ID=tu_chat_id
```

### Como probar Telegram desde la API

```bash
curl -X POST http://localhost:3000/notifications/test-telegram
```

Si todo esta correcto, el bot enviara:

```text
✅ Notificacion de prueba

Backup Control Center esta conectado correctamente con Telegram.
```

## Frontend

La interfaz Angular incluye:

- Dashboard con metricas principales
- Listado de tareas de backup
- Formulario de alta y edicion
- Boton para ejecutar backups
- Historial de ejecuciones
- Filtro por estado
- Vista de detalle y logs
- Verificacion manual
- Boton para probar Telegram

## Base de datos

Tablas principales:

- `backup_jobs`
- `backup_runs`
- `backup_logs`

El seed inicial crea tareas ficticias si la base de datos esta vacia.

## Swagger

Swagger queda disponible en:

```text
http://localhost:3000/api
```

## Pruebas realizadas

Se ha preparado una guia de pruebas manuales en [docs/pruebas.md](/c:/Users/danie/Escritorio/Cosas Dani/Backup-Center/backup-control-center/docs/pruebas.md:1), incluyendo:

- levantado de contenedores
- comprobacion de servicios
- creacion de tareas
- ejecucion de backups
- consulta de historial
- consulta de logs
- verificacion de ZIPs
- prueba de Telegram

## Capturas recomendadas para portfolio o LinkedIn

- Dashboard con metricas y estado de Telegram
- Tabla de tareas de backup
- Historial de ejecuciones con varios estados
- Detalle de una ejecucion con logs
- Swagger abierto en `/api`
- Docker Desktop mostrando los contenedores
- Adminer mostrando las tablas de PostgreSQL

## Mejoras futuras

Resumen rapido:

- Programar backups automaticos
- Notificaciones mas avanzadas por Telegram
- Envio de email si un backup falla
- Restaurar backups desde la interfaz
- Eliminar backups antiguos automaticamente
- Login con JWT
- Roles de usuario
- Backup de PostgreSQL
- Integracion con almacenamiento externo
- Tests automatizados
- Despliegue en VPS
- Monitorizacion de espacio y alertas
- Integracion futura con Prometheus y Grafana

Detalle completo en [docs/mejoras-futuras.md](/c:/Users/danie/Escritorio/Cosas Dani/Backup-Center/backup-control-center/docs/mejoras-futuras.md:1).

## Conclusion

`Backup Control Center` es una demo pequena pero funcional que une desarrollo web, automatizacion de backups, persistencia, contenedores, logs y notificaciones. La prioridad del proyecto es la claridad, la seguridad del entorno de pruebas y la presentacion profesional para portfolio tecnico.
