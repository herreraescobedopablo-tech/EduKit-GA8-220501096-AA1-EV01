# EduKit - Plataforma de donaciones educativas

## Información del proyecto

- Aprendiz: Pablo Herrera.
- Institución: Servicio Nacional de Aprendizaje (SENA).
- Programa: Tecnología en Análisis y Desarrollo de Software.
- Evidencia: GA8-220501096-AA1-EV01.
- Año: 2026.

## Descripción

EduKit es una aplicación web orientada a facilitar la donación
de recursos educativos, permitiendo conectar a personas que
desean donar materiales con usuarios que los necesitan.

El proyecto integra una interfaz web, una API REST y una base
de datos relacional MySQL.

## Objetivo

Desarrollar e integrar los módulos componentes del software,
aplicando buenas prácticas de programación, mecanismos de
seguridad, pruebas de software y control de versiones.

## Funcionalidades

- Registro de usuarios.
- Inicio y cierre de sesión.
- Autenticación mediante JWT.
- Consulta de donaciones.
- Filtrado por categorías.
- Publicación de donaciones.
- Solicitud de recursos educativos.
- Validación de información.
- Almacenamiento persistente en MySQL.

## Tecnologías utilizadas

### Frontend

- HTML5.
- CSS3.
- JavaScript.
- Bootstrap.
- Font Awesome.

### Backend

- Node.js.
- Express.
- mysql2.
- bcrypt.
- jsonwebtoken.
- dotenv.
- cors.

### Base de datos

- MySQL.
- MySQL Workbench.

### Herramientas de desarrollo

- Visual Studio Code.
- Postman.
- Live Server.
- Git.
- GitHub.

## Arquitectura del software

EduKit utiliza una arquitectura cliente-servidor organizada
en tres capas:

1. Capa de presentación: interfaz web.
2. Capa de lógica de negocio: API REST.
3. Capa de persistencia: base de datos MySQL.

## Estructura del proyecto

    PABLO_HERRERA_GA8_AA1_EV01/
    ├── frontend/
    │   ├── index.html
    │   ├── css/
    │   ├── js/
    │   └── img/
    ├── backend/
    │   ├── src/
    │   │   ├── app.js
    │   │   └── db.js
    │   ├── test/
    │   ├── package.json
    │   └── .env.example
    ├── database/
    │   └── edukit.sql
    ├── documentacion/
    ├── .gitignore
    └── README.md

## Requisitos de instalación

- Node.js.
- npm.
- MySQL Server.
- Visual Studio Code.
- Extensión Live Server.

## Instalación y ejecución

### 1. Configurar la base de datos

Importar el archivo database/edukit.sql mediante MySQL
Workbench.

### 2. Instalar las dependencias

Desde la carpeta principal del proyecto ejecutar:

    cd backend
    npm install

### 3. Configurar las variables de entorno

Crear una copia del archivo .env.example con el nombre .env.

Configurar las credenciales de MySQL y establecer una clave
secreta segura para JWT.

### 4. Ejecutar el servidor

Desde la carpeta backend ejecutar:

    node src/app.js

El servidor estará disponible en:

    http://localhost:3000

### 5. Ejecutar el frontend

Abrir frontend/index.html mediante la extensión Live Server
de Visual Studio Code.

## Servicios de la API REST

| Método | Ruta | Funcionalidad |
|--------|------|---------------|
| GET | /api/prueba-db | Verificar conexión MySQL |
| POST | /api/registro | Registrar usuarios |
| POST | /api/login | Autenticar usuarios |
| GET | /api/donaciones | Consultar donaciones |
| GET | /api/donaciones/:id | Consultar una donación |
| POST | /api/donaciones | Publicar donaciones |
| PUT | /api/donaciones/:id | Actualizar donaciones |
| DELETE | /api/donaciones/:id | Eliminar donaciones |
| POST | /api/solicitudes | Registrar solicitudes |
| GET | /api/solicitudes | Consultar solicitudes |

## Seguridad

El proyecto incorpora los siguientes mecanismos:

- Protección de contraseñas mediante bcrypt.
- Autenticación mediante JSON Web Token.
- Middleware de autenticación.
- Validación de datos.
- Consultas SQL parametrizadas.
- Manejo de errores.
- Variables de entorno.
- Exclusión de credenciales mediante .gitignore.

## Pruebas de software

Se realizaron pruebas de servicios web mediante Postman,
pruebas unitarias y pruebas de integración.

### Ejecutar pruebas unitarias

Desde la carpeta backend ejecutar:

    node --test test/auth.test.js

### Resultados obtenidos

- Pruebas unitarias ejecutadas: 4.
- Pruebas unitarias aprobadas: 4.
- Pruebas unitarias fallidas: 0.
- Pruebas de integración aprobadas: 6.

## Control de versiones

El proyecto utiliza Git y GitHub para administrar el código
fuente y registrar los cambios realizados durante el proceso
de desarrollo.

## Documentación

La documentación técnica se encuentra en la carpeta
documentacion e incluye los requerimientos, diagramas,
arquitectura, metodología, mecanismos de seguridad y
resultados de las pruebas.

## Autor

Pablo Herrera.

Aprendiz de Tecnología en Análisis y Desarrollo de Software.

SENA - Colombia, 2026.

Proyecto desarrollado con fines académicos.