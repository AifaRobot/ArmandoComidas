# ArmandoComidas

<p align="center">
  <img src="readme/images/presentation.png" alt="ArmandoComidas" width="380" />
</p>

Aplicación web de gestión de pedidos de comida. Permite a los clientes explorar el menú, armar su pedido y pagarlo con MercadoPago. Los administradores gestionan el menú, los ingredientes y el stock desde un panel dedicado.

---

## Funcionalidades

### Clientes

- Registro e inicio de sesión con JWT
- Exploración del menú con imágenes y precios
- Carrito persistente (se mantiene al recargar la página)
- Reserva de pedidos con validación de stock en tiempo real
- Pago mediante MercadoPago Checkout
- Historial de pedidos propios
- Interfaz disponible en español e inglés (i18n)

### Administradores

- ABM de platos (nombre, descripción, precio, imagen, estado activo/inactivo)
- Asignación de ingredientes con sus cantidades a cada plato
- ABM de ingredientes con control de stock
- Visualización y gestión de todos los pedidos (confirmar, cancelar)

### Bot de WhatsApp (n8n)

- Los clientes pueden interactuar con el sistema desde WhatsApp
- El bot muestra el menú, recibe pedidos y genera el link de pago de MercadoPago
- También permite cancelar un pedido activo desde el chat
- Implementado con un workflow de n8n que orquesta un agente de IA y herramientas HTTP contra el backend

### Stock

- El stock de ingredientes se descuenta automáticamente al reservar
- Se restaura si el pedido es cancelado o expira
- Las órdenes expiran automáticamente a los 50 minutos si no son pagadas

---

## Tecnologías

### Backend

| Tecnología                   | Versión |
| ---------------------------- | ------- |
| Java                         | 17      |
| Spring Boot                  | 4.0.5   |
| Spring Security + JWT (jjwt) | 0.12.6  |
| Spring Data JPA / Hibernate  | —       |
| PostgreSQL                   | 17      |
| MercadoPago SDK              | 2.1.26  |
| Cloudinary SDK               | 1.39.0  |
| Lombok                       | —       |
| Gradle                       | 8.14    |

### Frontend

| Tecnología   | Versión |
| ------------ | ------- |
| Next.js      | 16.2.1  |
| React        | 19      |
| TypeScript   | 5       |
| Tailwind CSS | 4       |

### Infraestructura

- Docker + Docker Compose (entornos de desarrollo y producción)
- n8n (automatización y bot de WhatsApp con agente de IA)

---

## Requisitos previos

- [Docker](https://www.docker.com/) y Docker Compose
- Cuenta en [MercadoPago Developers](https://www.mercadopago.com.ar/developers) (para obtener el Access Token)
- Cuenta en [Cloudinary](https://cloudinary.com/) (para subida de imágenes)

---

## Configuración

### 1. Variables de entorno

Copiá el archivo de ejemplo y completá los valores:

```bash
cp backend/.env.example backend/.env
```

```env
# Base de datos
POSTGRES_DB=armandocomidas
POSTGRES_USER=armando
POSTGRES_PASSWORD=changeme

# JWT
JWT_SECRET=una-clave-secreta-de-al-menos-32-caracteres!
JWT_EXPIRATION=86400000

# MercadoPago
MERCADOPAGO_ACCESS_TOKEN=TEST-tu-access-token
APP_WEBHOOK_URL=http://localhost:8080

# Cloudinary
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

---

## Correr la aplicación

### Desarrollo (con hot-reload)

```bash
docker compose -f docker-compose.dev.yml up
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8080

El backend usa `gradle bootRun` con devtools y el frontend usa `next dev`, por lo que los cambios se reflejan sin reiniciar los contenedores.

### Producción

```bash
docker compose up --build
```

Construye las imágenes optimizadas de backend y frontend y levanta todos los servicios.

---

## Estructura del proyecto

```
ArmandoComidas/
├── backend/                  # Spring Boot API
│   ├── src/
│   │   └── main/java/com/armandocomidas/
│   │       ├── controller/   # Endpoints REST
│   │       ├── service/      # Lógica de negocio
│   │       ├── entity/       # Entidades JPA
│   │       ├── dto/          # Request / Response
│   │       ├── repository/   # Spring Data repositories
│   │       ├── security/     # JWT, filtros, configuración
│   │       ├── config/       # Configuración de Cloudinary, MercadoPago, CORS
│   │       ├── exception/    # Manejo global de errores
│   │       └── scheduler/    # Expiración automática de órdenes
│   ├── .env.example
│   └── build.gradle
├── frontend/                 # Next.js App
│   ├── app/                  # Rutas (App Router)
│   │   ├── admin/            # Panel de administración
│   │   ├── (user)/           # Área de usuario
│   │   ├── login/            # Página de inicio de sesión
│   │   ├── register/         # Página de registro
│   │   └── api/              # Route handlers (auth, proxy)
│   ├── components/           # Componentes reutilizables (Navbar, Cart, FoodCard, etc.)
│   ├── context/              # AuthContext, LangContext
│   ├── lib/                  # API client, tipos, Cloudinary
│   ├── locales/              # Traducciones (es.json, en.json)
│   └── middleware.ts         # Protección de rutas
├── docker-compose.yml
└── docker-compose.dev.yml
```

---

## Capturas de pantalla

### Área pública y usuario

| Inicio de sesión                    | Menú y carrito                     |
| ----------------------------------- | ---------------------------------- |
| ![Login](readme/images/image-1.png) | ![Menú](readme/images/image-2.png) |

| Historial de pedidos                  |
| ------------------------------------- |
| ![Pedidos](readme/images/image-3.png) |

### Panel de administración

| Gestión de platos                    | Edición de plato                           |
| ------------------------------------ | ------------------------------------------ |
| ![Platos](readme/images/image-4.png) | ![Editar plato](readme/images/image-5.png) |

| Gestión de ingredientes                    | Nuevo ingrediente                               |
| ------------------------------------------ | ----------------------------------------------- |
| ![Ingredientes](readme/images/image-6.png) | ![Nuevo ingrediente](readme/images/image-7.png) |

| Gestión de pedidos                          |
| ------------------------------------------- |
| ![Pedidos admin](readme/images/image-8.png) |

### Bot de WhatsApp (n8n)

| Workflow n8n                           |
| -------------------------------------- |
| ![Workflow](readme/images/image-9.png) |

| Saludo y menú                              | Selección de plato                          |
| ------------------------------------------ | ------------------------------------------- |
| ![Menú WhatsApp](readme/images/image-10.png) | ![Pedido WhatsApp](readme/images/image-11.png) |

| Confirmación y pago                             | Pedido reservado (admin)                   |
| ----------------------------------------------- | ------------------------------------------ |
| ![Confirmación](readme/images/image-12.png) | ![Admin reservado](readme/images/image-14.png) |

| Cancelación desde WhatsApp                      | Pedido cancelado (admin)                    |
| ----------------------------------------------- | ------------------------------------------- |
| ![Cancelación](readme/images/image-15.png) | ![Admin cancelado](readme/images/image-16.png) |

---

## API — Endpoints principales

| Método | Ruta                          | Descripción              | Rol           |
| ------ | ----------------------------- | ------------------------ | ------------- |
| POST   | `/api/auth/register`          | Registro de usuario      | Público       |
| POST   | `/api/auth/login`             | Login, devuelve JWT      | Público       |
| GET    | `/api/foods`                  | Listar platos activos    | Público       |
| GET    | `/api/foods/admin`            | Listar todos los platos  | Admin         |
| POST   | `/api/foods`                  | Crear plato              | Admin         |
| PUT    | `/api/foods/{id}`             | Editar plato             | Admin         |
| PUT    | `/api/foods/{id}/ingredients` | Asignar ingredientes     | Admin         |
| DELETE | `/api/foods/{id}`             | Eliminar plato           | Admin         |
| GET    | `/api/ingredients`            | Listar ingredientes      | Admin         |
| POST   | `/api/ingredients`            | Crear ingrediente        | Admin         |
| PUT    | `/api/ingredients/{id}`       | Editar ingrediente       | Admin         |
| POST   | `/api/orders/reserve`         | Reservar pedido          | Usuario       |
| POST   | `/api/orders/{id}/pay`        | Iniciar pago MercadoPago | Usuario       |
| POST   | `/api/orders/{id}/cancel`     | Cancelar pedido          | Usuario/Admin |
| POST   | `/api/orders/{id}/confirm`    | Confirmar pedido         | Admin         |
| GET    | `/api/orders`                 | Listar pedidos           | Usuario/Admin |
