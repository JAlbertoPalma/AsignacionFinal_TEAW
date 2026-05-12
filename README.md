#Mini Tienda — Documentación del Proyecto

Aplicación web tipo "mini tienda" con arquitectura de microfrontends, API REST con Express + Sequelize + MySQL y un frontend modular con enrutamiento hash.

---

## Estructura del proyecto
mini-tienda/
├── backend/
│   ├── index.js                  ← Servidor Express principal
│   ├── package.json
│   ├── .env.example              ← Plantilla de variables de entorno
│   ├── models/
│   │   ├── db.js                 ← Conexión Sequelize
│   │   └── Product.js            ← Modelo de Producto
│   └── routes/
│       └── products.routes.js    ← Rutas CRUD + /api/stats
└── frontend/
    ├── index.html                ← HTML base (SPA)
    ├── styles.css                ← Estilos globales
    ├── main.js                   ← Router hash-based
    └── components/
        ├── header.js             ← Microfrontend 1: Nav + Toasts
        ├── productsList.js       ← Microfrontend 2: Lista y Detalle
        └── cartStats.js          ← Microfrontend 3: Carrito + Stats
```

---

## 1. Cómo configurar la base de datos

### Requisitos previos
- MySQL 8+ instalado y corriendo
- Node.js 18+

### Pasos
1. Crear la base de datos en MySQL:
   ```sql
   CREATE DATABASE mini_tienda CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Copiar el archivo de entorno:
   ```bash
   cd backend
   cp .env.example .env
   ```

3. Editar `.env` con tus credenciales:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=tu_password_real
   DB_NAME=mini_tienda
   DB_DIALECT=mysql
   PORT=3000
   ```

> **Nota:** Sequelize crea las tablas automáticamente al iniciar el servidor (`sync({ alter: true })`). No es necesario ejecutar migraciones manuales.

---

## 2. Cómo levantar el backend

```bash
cd backend
npm install
npm run dev  
# ó
npm start     
```

Verificar que funciona:
- `http://localhost:3000/api/status` → `{ "status": "ok" }`
- `http://localhost:3000/api/products` → array de productos

---

## 3. Cómo abrir el frontend

El frontend es HTML + JS puro. Tiene **dos opciones**:

### Opción A — Servidor estático (recomendada)
```bash
cd frontend
npx serve . 
# ó
python -m http.server 8080
```
Abrir `http://localhost:8080`

### Opción B — Abrir directamente
Abrir `frontend/index.html` en cualquier navegador moderno.
> Algunos navegadores bloquean `fetch` con `file://`. Usar la opción A si hay problemas.

---

## 4. Dónde se implementaron los conceptos requeridos

### Microfrontends
Cada componente en `frontend/components/` es un microfrontend independiente:

| Archivo | Responsabilidad |
|---|---|
| `header.js` | Navegación, badge del carrito, sistema de toasts |
| `productsList.js` | Lista de productos, vista de detalle, lógica de carrito |
| `cartStats.js` | Carrito completo, estadísticas locales y del servidor |

Cada uno expone funciones globales puras que el router (`main.js`) llama según la ruta activa.

---

### Async/Await
- `productsList.js` → `renderProductsList()` y `renderProductDetail()` usan `async/await` + `fetch`.
- `cartStats.js` → `renderStats()` consume `/api/stats` con `async/await`.
- `backend/routes/products.routes.js` → **todas** las rutas usan `async (req, res, next)`.

---

### Manejo de errores

**Backend:**
- Middleware 404 para rutas no encontradas (`index.js`).
- Middleware global de errores con 4 parámetros (`index.js`).
- Validación de `SequelizeValidationError` en POST/PUT.
- `try/catch` en todas las rutas con `next(err)`.

**Frontend:**
- `try/catch` en todos los `fetch`. El `catch` muestra un bloque `.error-box` en el DOM (no solo `console.error`).
- Si el backend está apagado, se muestra el mensaje de error con botón "Reintentar".
- `response.ok` verificado antes de procesar la respuesta.

---

### DOM y BOM

**DOM:**
- Todos los elementos se crean con `document.createElement()`.
- `innerHTML` usado solo para contenido estático sin riesgo.
- Los microfrontends manipulan el DOM directamente en sus funciones.

**BOM:**
- `window.addEventListener('hashchange', router)` — navegación.
- `window.addEventListener('load', router)` — carga inicial.
- `window.confirm()` — confirmación antes de eliminar/vaciar carrito.
- `window.alert()` — notificación al vaciar el carrito.
- `location.hash` — leído y escrito para el enrutamiento.
- `localStorage` — persistencia del carrito.

---

### Enrutamiento del lado del cliente
`main.js` implementa un router hash-based:

| Hash | Vista |
|---|---|
| `#/products` | Lista de productos |
| `#/product/:id` | Detalle de un producto |
| `#/cart` | Carrito de compras |
| `#/stats` | Estadísticas |

El router escucha `hashchange` y `load`, limpia el DOM y monta el componente correspondiente sin recargar la página.

---

### Almacenamiento del lado del cliente (localStorage)
- Clave: `mini_tienda_cart`
- Estructura: `Array<{ id, name, price, imageUrl, qty }>`
- Operaciones: agregar, incrementar/decrementar cantidad, eliminar ítem, vaciar todo.
- Implementado en `productsList.js` (escritura) y `cartStats.js` (lectura/modificación).

---

## 5. Endpoints de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/status` | Estado del servidor |
| GET | `/api/products` | Todos los productos |
| GET | `/api/products/:id` | Un producto por ID |
| POST | `/api/products` | Crear producto |
| PUT | `/api/products/:id` | Actualizar producto |
| DELETE | `/api/products/:id` | Eliminar producto |
| GET | `/api/stats` | Estadísticas del catálogo |

---

## 6. Pruebas manuales

1. Con el backend corriendo, navegar a `#/products` → debe verse la lista.
2. Apagar el backend (Ctrl+C) → ir a `#/products` → debe aparecer el error en pantalla.
3. Agregar productos → verificar que el badge del carrito se actualiza.
4. Ir a `#/cart` → ajustar cantidades, eliminar ítems, vaciar carrito.
5. Ir a `#/stats` → ver estadísticas del carrito y del servidor.
6. Navegar entre rutas → la página nunca se recarga completa.
