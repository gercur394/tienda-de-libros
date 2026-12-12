# Tienda de Libros

Tienda de Libros es un e-commerce de libros desarrollado con React. El catálogo y las órdenes de compra se almacenan en Cloud Firestore, y el registro e inicio de sesión de usuarios se gestionan con Firebase Authentication.

## Demo

Aplicación desplegada en Vercel: https://tienda-de-libros.vercel.app/

## Tecnologías utilizadas

- React y React Router (`react-router-dom`)
- Context API (estado global del carrito y de la sesión)
- Firebase: Cloud Firestore y Authentication (email y contraseña)
- Vite
- JavaScript
- CSS (Flexbox y Grid)
- ESLint
- Node.js y npm
- Git y GitHub

## Requisitos previos

- [Node.js](https://nodejs.org/) instalado
- [Git](https://git-scm.com/) instalado
- Un proyecto de Firebase propio (ver "Configuración de Firebase")

## Instalación y ejecución

1. Clonar el repositorio:

```
git clone https://github.com/gercur394/tienda-de-libros.git
```

2. Entrar en la carpeta del proyecto:

```
cd tienda-de-libros
```

3. Instalar las dependencias:

```
npm install
```

4. Crear el archivo `.env` a partir de `.env.example` y completar los valores (ver la sección siguiente).

5. Iniciar el servidor de desarrollo:

```
npm run dev
```

6. Abrir en el navegador la dirección que indica la terminal (normalmente `http://localhost:5173/`).

## Configuración de Firebase

La aplicación necesita un proyecto de Firebase. Las credenciales **no se incluyen en el repositorio**: se cargan en un archivo `.env` local, que está excluido en `.gitignore`.

1. Crear un proyecto en la consola de Firebase y habilitar **Cloud Firestore** y **Authentication** con el método **Correo electrónico/contraseña**.
2. Registrar una app web y copiar los valores de su configuración.
3. Copiar `.env.example` como `.env` y completar las variables:

| Variable | Descripción |
|---|---|
| `VITE_FIREBASE_API_KEY` | Clave de API de la app web |
| `VITE_FIREBASE_AUTH_DOMAIN` | Dominio de autenticación |
| `VITE_FIREBASE_PROJECT_ID` | ID del proyecto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de almacenamiento |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | ID del remitente de mensajes |
| `VITE_FIREBASE_APP_ID` | ID de la app |

4. Publicar las reglas de seguridad del archivo `firestore.rules` en Firestore (pestaña *Reglas*).
5. Crear la colección `products` con documentos como el del ejemplo de más abajo.

La configuración está centralizada en `src/firebase/config.js`, que exporta `db` (Firestore) y `auth` (Authentication).

## Colecciones de Firestore

### `products`

Catálogo de libros. El ID de cada documento es el que genera Firestore, y la aplicación lo incorpora al objeto como `id`.

```json
{
  "name": "Dune",
  "price": 24000,
  "category": "Ciencia ficción",
  "categorySlug": "ciencia-ficcion",
  "img": "/img/portada-generica.svg",
  "stock": 10,
  "description": "Una saga épica en un planeta desértico."
}
```

`categorySlug` es la versión de la categoría apta para URL (minúsculas, sin tildes ni espacios), y se usa para filtrar desde el servidor con `query` y `where`.

### `orders`

Órdenes de compra, creadas al confirmar el checkout.

```json
{
  "userId": "uid-del-usuario-autenticado",
  "userEmail": "usuario@ejemplo.com",
  "buyer": {
    "name": "Nombre Apellido",
    "phone": "1122334455",
    "address": "Calle 123",
    "city": "Ciudad",
    "notes": "Información adicional (opcional)"
  },
  "items": [
    { "id": "id-del-producto", "name": "Dune", "price": 24000, "quantity": 2 }
  ],
  "total": 48000,
  "createdAt": "marca de tiempo del servidor (serverTimestamp)"
}
```

## Reglas de seguridad

Están en `firestore.rules`:

- `products`: lectura pública y escritura denegada desde la aplicación.
- `orders`: solo un usuario autenticado puede crear una orden, y únicamente con su propio `userId`. Solo el dueño puede leerla. No se permite modificarla ni borrarla.

## Cómo verificar cada criterio

Guía para recorrer la aplicación y comprobar cada funcionalidad. Para probar, registrar un usuario con cualquier email y una contraseña de al menos 6 caracteres.

| Criterio | Dónde está | Cómo probarlo |
|---|---|---|
| Catálogo desde Firestore | `src/services/products.js`, usado por `ItemListContainer` | Al abrir `/`, aparece "Cargando..." y luego los libros. No hay datos locales en el proyecto |
| Filtro por categoría desde Firebase | `getProducts` (`query` y `where` sobre `categorySlug`) | Hacer clic en una categoría de la barra, por ejemplo `/category/ciencia-ficcion`. Con una categoría inexistente (`/category/abc`) se muestra un aviso |
| Detalle por ID | `getProductById` (`doc` y `getDoc`), usado por `ItemDetailContainer` | Hacer clic en un libro: la URL es `/item/<id de Firestore>`. Con un ID inexistente se muestra "Producto no encontrado" |
| Registro e inicio de sesión | `src/context/AuthContext.jsx` y `src/components/AuthForm.jsx` (rutas `/register` y `/login`) | Registrarse y volver a ingresar. Con datos incorrectos se muestra un mensaje de error en español |
| Sesión persistente | `onAuthStateChanged` en `AuthContext.jsx` | Iniciar sesión y recargar la página (F5): la sesión se mantiene |
| Usuario en la barra y cierre de sesión | `src/components/Navbar.jsx` | Con sesión iniciada se ve el email y el botón "Cerrar sesión". Al cerrarla, vuelven "Ingresar" y "Registrarse" |
| Checkout protegido | `src/components/ProtectedRoute.jsx`, ruta `/checkout` | Sin sesión, "Finalizar compra" en el carrito redirige al login, y tras ingresar se vuelve al checkout |
| Carrito vacío en el checkout | `src/components/Checkout.jsx` | Con sesión y carrito vacío, entrar a `/checkout` redirige al catálogo |
| Validación del formulario | `validate` en `Checkout.jsx` | Confirmar con campos vacíos o inválidos: se muestran errores y no se crea ninguna orden |
| Control de stock | `ItemDetail.jsx`, `ItemCount.jsx` y `addItem` en `CartContext.jsx` | El contador permite elegir solo hasta el stock del libro menos lo que ya está en el carrito. Al agotarlo, el detalle muestra un aviso con un enlace al carrito. `addItem` también limita la cantidad al stock |
| Generación de la orden | `src/services/orders.js` (`addDoc` con `serverTimestamp`) | Completar una compra: se muestra el ID de la orden, el carrito se vacía y aparece el documento en la colección `orders` |
| El carrito no se vacía si falla | `try/catch` en `Checkout.jsx` | El `clear()` se ejecuta solo después de que la orden se creó correctamente |
| Reglas de seguridad | `firestore.rules` | Sin autenticación, la creación de órdenes es rechazada. Se puede comprobar con el simulador de reglas de la consola de Firebase |
| Feedback de carga y errores | Estados `loading` y `error` en los contenedores, `AuthForm` y `Checkout` | Mensajes de carga ("Cargando...", "Procesando...") y de error en cada operación con Firebase |

## Carrito de compras

El estado del carrito vive en `src/context/CartContext.jsx` (`CartProvider` y el hook `useCart`). Expone `cart`, `addItem` (suma la cantidad si el producto ya existe, sin duplicarlo), `removeItem`, `clear`, `isInCart`, `totalItems` y `totalPrice`. Todas las actualizaciones son inmutables.

El carrito se guarda en memoria, por lo que se vacía al recargar la página.

## Navegación

| Ruta | Qué muestra |
|---|---|
| `/` | Listado con todos los libros |
| `/category/:id` | Listado filtrado por categoría |
| `/item/:id` | Detalle de un libro |
| `/cart` | Carrito |
| `/login` y `/register` | Inicio de sesión y registro |
| `/checkout` | Checkout (ruta protegida) |
| `*` | Página 404 |

`Layout` dibuja la `Navbar` (con el `CartWidget`) y un `Outlet`, por lo que la barra se ve en todas las rutas.

## Limitaciones conocidas

- El carrito se guarda en memoria, por lo que se vacía al recargar la página.
- El stock no se descuenta en Firestore al confirmar una compra.

## Despliegue en Vercel

La aplicación se publica en Vercel desde la rama `main` del repositorio. Cada actualización de `main` genera un nuevo despliegue.

- Las variables de entorno de Firebase (`VITE_FIREBASE_*`) están configuradas en el proyecto de Vercel.
- `vercel.json` redirige todas las rutas a `index.html`, para que las rutas internas de React Router funcionen al recargar la página.
- El dominio de Vercel está agregado a los dominios autorizados de Firebase Authentication.

## Estructura del proyecto

```
tienda-de-libros/
├── public/
│   ├── favicon.svg
│   └── img/
│       └── portada-generica.svg
├── src/
│   ├── components/
│   │   ├── AuthForm.jsx
│   │   ├── Cart.css / Cart.jsx
│   │   ├── CartWidget.jsx
│   │   ├── Checkout.jsx
│   │   ├── Form.css
│   │   ├── Item.css / Item.jsx
│   │   ├── ItemCount.css / ItemCount.jsx
│   │   ├── ItemDetail.css / ItemDetail.jsx
│   │   ├── ItemDetailContainer.jsx
│   │   ├── ItemList.css / ItemList.jsx
│   │   ├── ItemListContainer.jsx
│   │   ├── Layout.jsx
│   │   ├── Navbar.css / Navbar.jsx
│   │   ├── NotFound.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
│   ├── firebase/
│   │   └── config.js
│   ├── services/
│   │   ├── orders.js
│   │   └── products.js
│   ├── utils/
│   │   ├── authErrors.js
│   │   └── slugify.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── firestore.rules
├── index.html
├── package-lock.json
├── package.json
├── vercel.json 
├── README.md
└── vite.config.js
```