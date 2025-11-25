# ☕ Coffee Daisy

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)

> **Coffee Daisy** es una plataforma de e-commerce moderna y elegante dedicada a la venta de café de especialidad artesanal. Diseñada para ofrecer una experiencia de usuario premium, desde la exploración de productos hasta un proceso de pago fluido y seguro.

---

## 📑 Tabla de Contenidos

- [Características Principales](#-características-principales)
- [Stack Tecnológico](#-stack-tecnológico)
- [Arquitectura del Proyecto](#-arquitectura-del-proyecto)
- [Instalación y Configuración](#-instalación-y-configuración)
- [Despliegue](#-despliegue)
- [Estructura de Directorios](#-estructura-de-directorios)
- [Autor](#-autor)

---

## ✨ Características Principales

### 🛍️ Experiencia de Compra

- **Catálogo Interactivo:** Exploración fluida de productos con filtrado y búsqueda.
- **Detalle de Producto:** Vistas inmersivas con galerías de imágenes, descripciones detalladas y productos relacionados.
- **Carrito Inteligente:** Gestión de estado persistente del carrito de compras.
- **Checkout Multi-paso:** Proceso de pago guiado (Envío -> Pago -> Confirmación) con validación en tiempo real.

### 👤 Gestión de Usuarios

- **Autenticación Segura:** Registro e inicio de sesión con persistencia de sesión.
- **Perfil de Usuario:** Panel personal para gestionar información y ver historial de pedidos.

### 🛡️ Panel de Administración

- **Dashboard:** Vista general de métricas clave.
- **Gestión de Órdenes:** Visualización y actualización de estados de pedidos.
- **Gestión de Usuarios:** Control total sobre roles y accesos de usuarios.

### 🌐 Contenido

- **Blog Integrado:** Sección de noticias y artículos para engagement con clientes.
- **Diseño Responsivo:** UI/UX optimizada para dispositivos móviles, tablets y escritorio.

---

## 🛠 Stack Tecnológico

### Frontend

- **[React 18](https://reactjs.org/)**: Biblioteca principal para la interfaz de usuario.
- **[Vite](https://vitejs.dev/)**: Entorno de desarrollo de próxima generación.
- **[React Router 6](https://reactrouter.com/)**: Enrutamiento dinámico del lado del cliente.
- **[Bootstrap 5](https://getbootstrap.com/)**: Framework CSS para diseño responsivo y componentes.
- **[CSS Modules](https://github.com/css-modules/css-modules)**: Estilos encapsulados y modulares.

### Backend & Servicios

- **[Xano](https://www.xano.com/)**: Backend No-Code escalable para API REST y base de datos.
- **[Firebase Hosting](https://firebase.google.com/docs/hosting)**: Alojamiento web rápido y seguro.

---

## 🏗 Arquitectura del Proyecto

El proyecto sigue una arquitectura basada en componentes y servicios:

- **Componentes:** Reutilizables y aislados (Header, Footer, ProductCard).
- **Páginas:** Vistas principales que componen la aplicación.
- **Contextos:** Gestión de estado global (AuthContext, CartContext).
- **Servicios:** Capa de abstracción para la comunicación con la API (Xano), utilizando un patrón de adaptador para manejar endpoints flexibles.

---

## � Instalación y Configuración

Sigue estos pasos para levantar el proyecto en tu entorno local.

### Prerrequisitos

- Node.js (v16 o superior)
- npm o yarn

### Pasos

1.  **Clonar el repositorio**

    ```bash
    git clone https://github.com/tu-usuario/coffee-daisy.git
    cd coffee-daisy
    ```

2.  **Instalar dependencias**

    ```bash
    npm install
    ```

3.  **Configurar Variables de Entorno**
    Crea un archivo `.env` en la raíz del proyecto y configura tus endpoints de Xano:

    ```env
    VITE_XANO_API_BASE=https://x8ki-letl-twmt.n7.xano.io/api:tu_grupo
    VITE_XANO_ORDERS_PATH=/orders
    # ... otras variables de configuración
    ```

4.  **Ejecutar en desarrollo**
    ```bash
    npm run dev
    ```
    La aplicación estará disponible en `http://localhost:5173`.

---

## ☁ Despliegue

El proyecto está optimizado para **Firebase Hosting**.

1.  **Construir para producción**

    ```bash
    npm run build
    ```

    Esto generará una carpeta `dist` optimizada.

2.  **Desplegar**

    ```bash
    firebase deploy
    ```

    > **Nota:** Asegúrate de tener instalado `firebase-tools` y haber hecho login con `firebase login`.

---

## 📂 Estructura de Directorios

```
src/
├── assets/         # Recursos estáticos (imágenes, videos)
├── components/     # Componentes UI reutilizables
├── context/        # Estado global (Auth, Cart)
├── pages/          # Vistas de la aplicación (Rutas)
├── services/       # Lógica de API y comunicación de datos
├── App.jsx         # Componente raíz y configuración de rutas
└── main.jsx        # Punto de entrada de la aplicación
```

---

## ✒ Autor

**Coffee Daisy Team** - _Desarrollo y Diseño_

---

<div align="center">
  <sub>Construido con ❤ y mucho ☕</sub>
</div>
