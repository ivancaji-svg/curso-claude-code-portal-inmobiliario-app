# Plan técnico — Portal Inmobiliario

## 1. Arquitectura

Monorepo con dos aplicaciones Next.js independientes, frontend y backend, que se comunican solo mediante REST.

```text
Navegador
      │  /api/** (mismo origen)
      ▼
apps/frontend   Next.js + React
      │  rewrite hacia BACKEND_URL
      ▼
apps/backend    Next.js, Route Handlers /api/**
      │
      ▼
Capa de servicios
      │
      ▼
Repositorio / ORM
      │
      ▼
PostgreSQL
```

El navegador solo conoce el dominio del frontend, que reenvía `/api/**` al backend. Así no se necesita CORS y la cookie de sesión pertenece al mismo origen.

Integraciones externas:

```text
Cloudinary  → imágenes
Google Maps → ubicación
Web3Forms   → contacto
```

## 2. Tecnologías obligatorias

- Next.js
- React
- TypeScript
- PostgreSQL
- API REST con Route Handlers de Next.js
- Cloudinary
- Google Maps
- Web3Forms

## 3. Restricciones

- No utilizar Server Actions.
- No acceder a PostgreSQL directamente desde componentes React.
- No almacenar imágenes binarias en PostgreSQL.
- No exigir latitud/longitud en el formulario ADMIN.
- No implementar funcionalidades especulativas fuera de `spec.md`.

## 4. Estructura

```text
apps/
├── frontend/            Interfaz (puerto 3000)
│   └── src/
│       ├── app/         páginas: /, properties, account, admin
│       ├── components/
│       ├── hooks/
│       └── lib/
└── backend/             API REST (puerto 3001)
    ├── drizzle/         migraciones
    ├── scripts/         seed
    └── src/
        ├── app/api/
        ├── services/
        ├── repositories/
        └── lib/
packages/
└── shared/              tipos y esquemas Zod del contrato REST
```

Reglas:

- npm workspaces, con un único `package-lock.json` en la raíz;
- `frontend` y `backend` no se importan entre sí: solo pueden importar `shared`;
- `shared` no contiene acceso a datos, secretos ni componentes;
- `frontend` no depende de `pg` ni de Drizzle, y no recibe `DATABASE_URL`;
- `backend` no contiene páginas de interfaz;
- la autorización se comprueba siempre en `backend`.

## 5. Modelo de datos

Entidades:

- User
- Property
- PropertyImage
- Feature
- Favorite
- Inquiry

Relaciones:

```text
User 1 --- * Favorite * --- 1 Property
User 1 --- * Inquiry  * --- 1 Property

Property 1 --- * PropertyImage
Property * --- * Feature
```

`Inquiry.userId` puede ser nulo para permitir consultas de visitantes.

## 6. Persistencia

PostgreSQL es la única base de datos.

Seleccionar un ORM compatible con las versiones actuales de Next.js y PostgreSQL.

Requisitos:

- migraciones;
- claves foráneas;
- restricciones de unicidad;
- índices cuando estén justificados;
- seed para desarrollo.

Restricciones importantes:

- `User.email` único;
- combinación `(userId, propertyId)` única en favoritos.

## 7. API REST

Propiedades públicas:

```text
GET /api/properties
GET /api/properties/{id}
```

Autenticación:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

Favoritos:

```text
GET    /api/favorites
POST   /api/favorites/{propertyId}
DELETE /api/favorites/{propertyId}
```

Consultas:

```text
POST /api/inquiries
```

Administración:

```text
GET    /api/admin/properties
POST   /api/admin/properties
GET    /api/admin/properties/{id}
PUT    /api/admin/properties/{id}
DELETE /api/admin/properties/{id}
```

Crear recursos REST adicionales cuando sean necesarios para:

- imágenes;
- características;
- usuarios;
- consultas.

## 8. Responsabilidades

### Route Handlers

- recibir y analizar HTTP;
- validar entrada básica;
- invocar servicios;
- devolver respuestas HTTP.

### Servicios

- lógica de aplicación;
- reglas de negocio;
- coordinación de persistencia e integraciones.

### Repositorios / ORM

- persistencia;
- consultas a PostgreSQL;
- sin lógica de presentación.

### React

- interfaz;
- interacción;
- estado visual;
- consumo de REST;
- sin acceso directo a base de datos.

## 9. Búsqueda y filtros

`GET /api/properties` debe soportar parámetros como:

```text
search
operation
type
minPrice
maxPrice
bedrooms
bathrooms
minUsableArea
district
province
department
sort
```

`type` admite varios valores separados por comas: `type=HOUSE,APARTMENT`.

`sort` admite `newest` (predeterminado), `price-asc`, `price-desc`, `area-asc` y `area-desc`. La superficie es la útil o, si no existe, la total; las propiedades sin superficie van al final.

El filtrado y ordenamiento debe ejecutarse principalmente en PostgreSQL y no cargando todo el catálogo en el navegador.

## 10. Autenticación y autorización

Utilizar un mecanismo seguro compatible con la API REST.

Requisitos:

- hashing de contraseñas;
- almacenamiento seguro de sesión/token;
- autorización en servidor;
- no almacenar tokens sensibles en `localStorage`;
- usuarios inactivos no pueden autenticarse;
- endpoints ADMIN requieren ADMIN;
- endpoints privados USER requieren autenticación.

## 11. Cloudinary

Flujo:

```text
ADMIN
  │
selecciona archivo
  │
  ▼
API REST
  │
  ▼
Cloudinary
  │
 URL + publicId
  │
  ▼
PostgreSQL
```

Validar:

- tipo;
- tamaño;
- autorización.

La eliminación debe mantener sincronizados Cloudinary y PostgreSQL.

Hasta integrar la subida (Paso 26), el seed y la portada usan fotos de prueba enlazadas desde `images.unsplash.com`. Su `publicId` empieza con `seed/` y no existe en Cloudinary. Deben reemplazarse antes de publicar el portal.

### Sistema visual

- Los colores, las tipografías y los radios se definen una sola vez como variables en `apps/frontend/src/app/globals.css`, con variante clara y oscura.
- Titulares y precios en Marcellus; el resto del texto en Figtree.
- El color primario se reserva para las acciones y los enlaces.
- La interfaz se revisa con el skill `web-design-guidelines`.

## 12. Google Maps

Construir la ubicación utilizando:

- dirección;
- distrito;
- provincia;
- departamento;
- país.

No solicitar coordenadas manuales.

Usar Maps JavaScript API, que funciona con la Demo Key de Google durante el desarrollo:

- `Place.searchByText` (Places API New) ubica la dirección escrita y el mapa marca un área, porque la ubicación puede ser aproximada;
- el mapa se carga solo cuando está por verse en pantalla, para no gastar la cuota;
- el servidor lee `GOOGLE_MAPS_API_KEY` y la entrega a la página, así que la clave debe restringirse por dominio y por API en Google Cloud;
- sin clave, o si Google falla, se muestra un aviso y un enlace a Google Maps.

La Demo Key no sirve para producción: antes de publicar debe reemplazarse por una clave con facturación.

Si posteriormente se requiere geocodificación interna, debe ser transparente para ADMIN y no modificar los campos obligatorios del formulario.

## 13. Web3Forms

Flujo:

1. validar datos;
2. identificar propiedad;
3. identificar usuario autenticado cuando exista;
4. persistir consulta mediante la API REST (Paso 21);
5. enviar mediante Web3Forms;
6. informar el resultado.

Web3Forms solo admite envíos desde el navegador en su plan gratuito: desde un servidor exige un plan de pago y autorizar su IP. Por eso el frontend hace el envío. Su clave de acceso es pública por diseño y no es un secreto: solo permite enviar mensajes a su dueño.

La validación usa el mismo esquema Zod de `packages/shared` en el formulario y, desde el Paso 21, en la API.

Definir un comportamiento claro ante fallos para evitar perder silenciosamente una consulta.

## 14. Errores

Utilizar códigos HTTP apropiados:

- 400
- 401
- 403
- 404
- 409
- 500

Formato recomendado:

```json
{
  "message": "Propiedad no encontrada",
  "status": 404
}
```

No exponer stack traces internos.

## 15. Variables de entorno

Utilizar variables de entorno para:

- conexión PostgreSQL;
- secretos de autenticación;
- credenciales Cloudinary;
- configuración Google Maps;
- clave Web3Forms.

Cada aplicación tiene su propio `.env.example`, sin secretos reales:

- `apps/backend`: PostgreSQL, autenticación y Cloudinary;
- `apps/frontend`: `BACKEND_URL`, Google Maps y Web3Forms.

## 16. Validación

Como mínimo validar:

- build;
- migraciones;
- endpoints REST;
- autenticación;
- autorización;
- filtros;
- favoritos;
- consultas;
- subida/eliminación Cloudinary;
- CRUD ADMIN;
- comportamiento responsive.

## 17. Definición de terminado

Una tarea está terminada cuando:

- cumple `spec.md`;
- respeta este plan;
- el build pasa;
- las validaciones correspondientes pasan;
- no quedan errores bloqueantes;
- su checkbox se actualiza en `tasks.md`.
