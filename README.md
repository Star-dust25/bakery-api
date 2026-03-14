# Artesano - Sistema de Postres Artesanales

Sistema web completo de e-commerce para una tienda de postres artesanales con carrito de compras, gestión de pedidos y delivery.

## Tabla de Contenidos

- [Primeros Pasos e Inicio de Sesión](#primeros-pasos-e-inicio-de-sesión)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Requisitos Previos](#requisitos-previos)
- [Instalación y Configuración](#instalación-y-configuración)
- [Configuración de APIs Externas](#configuración-de-apis-externas)
- [Ejecución del Proyecto](#ejecución-del-proyecto)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Funcionalidades Principales](#funcionalidades-principales)

---

## **IMPORTANTE:** Primeros Pasos e Inicio de Sesión

### Cómo Acceder al Sistema

El sistema **NO tiene credenciales predefinidas** ni usuarios por defecto. Debes crear una cuenta antes de poder acceder.

### Registro e Inicio de Sesión

1. **Registro Inicial:**
   - Ve a la página principal y haz clic en **"Registrarse"**
   - Completa el formulario con:
     - **Correo electrónico** válido
     - **Contraseña** segura

2. **Verificación de Correo Electrónico:**
   - Al registrarte, recibirás un correo electrónico de verificación
   - **Revisa tu bandeja de entrada** (y la carpeta de spam/correo no deseado)
   - Haz clic en el enlace de verificación del correo
   - Tu cuenta quedará activada automáticamente

3. **Inicio de Sesión:**
   - Una vez verificada tu cuenta, podrás iniciar sesión con:
     - Tu correo electrónico
     - Tu contraseña
   - También puedes usar **"Iniciar sesión con Google"** (opcional)

### Configuración Necesaria para el Email

Para que funcione el envío de correos de verificación, asegúrate de configurar correctamente el SMTP en `application.properties`:

```properties
spring.mail.username=tu_email@gmail.com
spring.mail.password=tu_app_password_de_gmail
```

**Nota:** Si usas Gmail, necesitas generar una "Contraseña de aplicación" desde tu cuenta de Google (no uses tu contraseña personal).

---

## Tecnologías Utilizadas

### Backend
- **Java 21** - Lenguaje de programación
- **Spring Boot 3.x** - Framework principal
- **Spring Security** - Autenticación y autorización
- **Spring Data JPA** - Persistencia de datos
- **MySQL** - Base de datos relacional
- **Maven** - Gestión de dependencias
- **JavaMail** - Envío de correos electrónicos
- **OAuth2** - Autenticación con Google

### Frontend
- **React 18** - Biblioteca de interfaz de usuario
- **Vite** - Build tool y servidor de desarrollo
- **React Router** - Navegación SPA
- **Axios** - Cliente HTTP
- **React Icons** - Iconografía
- **CSS3** - Estilos personalizados

### APIs Externas
- **Google Maps JavaScript API** - Mapas interactivos
- **Google Maps Geocoding API** - Conversión de coordenadas a direcciones
- **Google Places API** - Autocompletado de direcciones
- **Google OAuth2 API** - Inicio de sesión con Google

---

## Requisitos Previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

- **Java JDK 21** o superior
- **Node.js 18** o superior
- **npm** (incluido con Node.js)
- **MySQL 8.0** o superior
- **Maven 3.8** o superior (opcional, ya incluido en el proyecto)

---

## Instalación y Configuración

### 1. Clonar el Repositorio

```bash
git clone <url-del-repositorio>
cd PF_Css_Avanzado
```

### 2. Configurar la Base de Datos

1. Inicia tu servidor MySQL
2. Crea un usuario con las siguientes credenciales (o modifica `application.properties`):
   - **Usuario:** `12345`
   - **Contraseña:** `12345`
3. El proyecto creará automáticamente la base de datos `tienda_postres` al ejecutarse

### 3. Configurar el Backend

#### Editar `backend/src/main/resources/application.properties`

```properties
# Base de datos
spring.datasource.username=TU_USUARIO_MYSQL
spring.datasource.password=TU_CONTRASEÑA_MYSQL

# OAuth2 Google (si deseas usar login con Google)
spring.security.oauth2.client.registration.google.client-id=TU_CLIENT_ID
spring.security.oauth2.client.registration.google.client-secret=TU_CLIENT_SECRET

# Email (para envío de correos de verificación)
spring.mail.username=TU_EMAIL@gmail.com
spring.mail.password=TU_APP_PASSWORD
```

### 4. Configurar el Frontend

#### Editar `frontend/index.html`

```html
<!-- Reemplaza con tu API Key de Google Maps -->
<script
  src="https://maps.googleapis.com/maps/api/js?key=TU_API_KEY_DE_GOOGLE_MAPS&libraries=places"
  async
  defer
></script>
```

---

## Configuración de APIs Externas

### Google Maps API

Este proyecto utiliza Google Maps para funcionalidades de geolocalización y mapas interactivos.

#### Paso 1: Crear un Proyecto en Google Cloud

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la facturación (Google ofrece $200 de crédito gratuito)

#### Paso 2: Habilitar las APIs Necesarias

Habilita las siguientes APIs desde el menú "APIs y Servicios" > "Biblioteca":

- **Maps JavaScript API** - Para mapas interactivos
- **Geocoding API** - Para convertir coordenadas en direcciones
- **Places API** - Para autocompletado de direcciones

#### Paso 3: Crear una API Key

1. Ve a "Credenciales" > "Crear credenciales" > "Clave de API"
2. Copia la API Key generada
3. **IMPORTANTE:** Configura restricciones de seguridad

#### Paso 4: Configurar Restricciones de Seguridad

**Restricciones de Aplicación:**
1. Selecciona tu API Key
2. En "Restricciones de aplicación", elige **"HTTP referrers (sitios web)"**
3. Agrega los dominios permitidos:
   ```
   localhost:*
   http://localhost:*
   https://localhost:*
   tu-dominio-produccion.com/*
   https://tu-dominio-produccion.com/*
   ```

**Restricciones de API:**
1. En "Restricciones de API", selecciona **"Restringir clave"**
2. Marca SOLO las siguientes APIs:
   - Maps JavaScript API
   - Geocoding API
   - Places API
3. Desmarca todas las demás

#### Paso 5: Configurar Cuotas (Opcional pero Recomendado)

1. Ve a "Cuotas" en el menú lateral
2. Establece límites diarios para controlar costos:
   - Maps JavaScript API: 25,000 cargas/día
   - Geocoding API: 2,500 peticiones/día
   - Places API: 2,500 peticiones/día

### Google OAuth2 (Opcional)

Si deseas habilitar el inicio de sesión con Google:

1. Ve a "Credenciales" > "Crear credenciales" > "ID de cliente de OAuth 2.0"
2. Tipo de aplicación: "Aplicación web"
3. URIs de redirección autorizados:
   ```
   http://localhost:8080/login/oauth2/code/google
   ```
4. Copia el Client ID y Client Secret en `application.properties`

---

## Ejecución del Proyecto

### Ejecutar el Backend

```bash
# Opción 1: Usando Maven Wrapper (recomendado)
cd backend
./mvnw spring-boot:run

# Opción 2: Usando Maven instalado
cd backend
mvn spring-boot:run
```

El backend estará disponible en: **http://localhost:8080**

### Ejecutar el Frontend

```bash
# Instalar dependencias (solo la primera vez)
cd frontend
npm install

# Ejecutar en modo desarrollo
npm run dev
```

El frontend estará disponible en: **http://localhost:5173**

### Ejecutar Ambos Simultáneamente

Abre dos terminales y ejecuta cada comando en una terminal diferente.

---

## Estructura del Proyecto

```
PF_Css_Avanzado/
├── backend/                    # Aplicación Spring Boot
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/          # Código fuente Java
│   │   │   └── resources/
│   │   │       └── application.properties  # Configuración
│   └── pom.xml                # Dependencias Maven
│
├── frontend/                   # Aplicación React
│   ├── src/
│   │   ├── components/        # Componentes reutilizables
│   │   ├── pages/            # Páginas principales
│   │   ├── services/         # Servicios API
│   │   └── context/          # Context API de React
│   ├── package.json          # Dependencias npm
│   └── index.html            # Punto de entrada HTML
│
└── README.md                 # Este archivo
```

---

## Funcionalidades Principales

### Para Clientes
- Registro e inicio de sesión (email o Google)
- Explorar catálogo de postres
- Carrito de compras con persistencia
- Gestión de direcciones de entrega
- Creación de pedidos (delivery o recojo en tienda)
- Seguimiento de pedidos en tiempo real
- Historial de compras
- Perfil de usuario personalizado

### Características Técnicas
- Autenticación JWT
- Verificación de email
- Integración con Google Maps
- Diseño responsive (móvil y desktop)
- Modo oscuro nativo
- Carga optimizada con Vite

---

## Seguridad

### Credenciales Sensibles

El archivo `application.properties` contiene credenciales sensibles. En producción:

1. **NO subas este archivo a repositorios públicos**
2. Usa variables de entorno
3. Implementa un sistema de secretos (AWS Secrets Manager, Azure Key Vault, etc.)

### API Keys de Google Maps

**Estado Actual:** Las APIs de Google Maps están **DESACTIVADAS** por seguridad.

**Para reactivarlas:**
1. Sigue la sección [Configuración de APIs Externas](#-configuración-de-apis-externas)
2. Habilita las APIs necesarias en Google Cloud Console
3. Configura las restricciones de seguridad
4. Reemplaza la API Key en `frontend/index.html`

**Impacto de tener las APIs desactivadas:**
- No funcionará el mapa de selección de ubicación
- No se autocompletarán direcciones desde GPS
- El resto del sistema funciona normalmente

---

## Contacto y Soporte

Para dudas o problemas con el proyecto, contacta al equipo de desarrollo.

---

## Licencia

Este proyecto es privado y está protegido por derechos de autor.
