# Portal Inmobiliario — SDD

Proyecto base para desarrollar un portal inmobiliario utilizando **Spec-Driven Development (SDD)** con Claude Code.

## Estructura

```text
.
├── apps/
│   ├── frontend/     Interfaz Next.js (puerto 3000)
│   └── backend/      API REST Next.js, migraciones y seed (puerto 3001)
├── packages/
│   └── shared/       Tipos y esquemas del contrato REST
├── specs/
│   └── portal-inmobiliario/
│       ├── spec.md
│       ├── plan.md
│       └── tasks.md
├── CLAUDE.md
└── docker-compose.yml  pgAdmin
```

## Puesta en marcha

Requiere Node.js y un servidor PostgreSQL.

1. Instala las dependencias con `npm install`.
2. Copia `apps/backend/.env.example` y `apps/frontend/.env.example` como `.env.local` en su misma carpeta y completa los valores.
3. Prepara la base de datos con `npm run db:migrate` y `npm run db:seed`.
4. Inicia ambas aplicaciones con `npm run dev` y abre http://localhost:3000.

Para usar pgAdmin, copia `.env.pgadmin.example` como `.env.pgadmin`, define la contraseña, ejecuta `docker compose up -d` y abre http://localhost:5050.

## Documentos

### `CLAUDE.md`

Contiene las instrucciones permanentes que Claude Code debe seguir durante el desarrollo.

### `spec.md`

Define **qué debe hacer la aplicación**: funcionalidades, usuarios, propiedades, filtros, imágenes, ubicación, contacto, administración y criterios de aceptación.

### `plan.md`

Define **cómo se construirá técnicamente**: arquitectura, PostgreSQL, API REST, autenticación, Cloudinary, Google Maps, Web3Forms y separación de responsabilidades.

### `tasks.md`

Divide la implementación en una secuencia incremental de tareas.

## Comenzar con Claude Code

Abre Claude Code desde la raíz del repositorio y utiliza:

```text
Lee CLAUDE.md y todos los documentos del directorio
specs/portal-inmobiliario/.

Analiza la especificación, el plan técnico y la lista de tareas.

Comienza únicamente con la primera tarea pendiente de tasks.md.
No avances a la siguiente tarea hasta que te lo indique.
```

Para continuar posteriormente:

```text
Continúa con la siguiente tarea pendiente de tasks.md.

Consulta spec.md y plan.md cuando sea necesario.
Implementa únicamente esa tarea, valida los cambios y márcala
como completada cuando esté correctamente terminada.

No avances a la siguiente tarea.
```
