# HAMBRE · Menú digital y pedidos

Aplicación web del restaurante **HAMBRE** (comida ecuatoriana).

- **frontend/**: Angular 20 (menú para clientes, pantalla de cocina y panel de administración).
- **backend/**: Node.js + Express + MySQL + Socket.IO (pedidos en tiempo real).

## 1. Base de datos
En tu MySQL ejecuta, dentro de tu base de datos (la de `DB_NAME`):
1. `backend/db/schema.sql` (crea las tablas si no existen).
2. `backend/db/seed.sql` (carga el menú de HAMBRE; solo si la tabla `productos` está vacía).

## 2. Backend
```bash
cd backend
npm install
cp .env.example .env          # luego edítalo con tus datos de MySQL
npm run hash -- "TuClaveSegura"   # pega la línea que imprime en ADMIN_PASSWORD_HASH
npm run dev                   # http://localhost:3000
```
Importante: el archivo `.env` NUNCA se sube a git. Si antes subiste uno con la contraseña de tu base de datos, cámbiala.

## 3. Frontend
```bash
cd frontend
npm install
npm start                     # http://localhost:4200
```

## Pantallas
| Dirección | Quién la usa |
|---|---|
| `/` | Clientes: menú, carrito y envío del pedido |
| `/?mesa=5` | Igual, con la mesa 5 ya escrita (úsala en el código QR de cada mesa) |
| `/ingresar` | Personal: inicio de sesión |
| `/cocina` | Cocina: pedidos en vivo (requiere sesión) |
| `/admin` | Administración: resumen, productos y pedidos (requiere sesión) |

## Publicar (deploy)
1. Backend: súbelo a un servicio como Render o Railway con las variables del `.env`, y pon en `CORS_ORIGIN` la dirección de tu frontend.
2. Frontend: cambia `src/environments/environment.prod.ts` por la dirección de tu backend, ejecuta `npm run build` y publica la carpeta `dist/hambre/browser`. Configura que cualquier ruta devuelva `index.html`.

## Fotos de los platos
Copia las fotos en `frontend/public/img/` y escribe su ruta (por ejemplo `/img/encebollado.jpg`) en el campo «Imagen» al editar el producto desde `/admin`. Sin foto se muestra un ícono.
