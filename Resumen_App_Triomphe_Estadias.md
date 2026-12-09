# Resumen técnico de la aplicación "Triomphe Bienes Raíces"
*(Material de apoyo para el reporte del proyecto de estadías)*

## 1. Descripción general
Triomphe es una aplicación multiplataforma (web y Android) para la empresa Triomphe Bienes Raíces, dedicada principalmente a la venta de **remates bancarios** y otras líneas de negocio inmobiliario (crédito, renta, contado, inversiones). Tiene dos caras:

- **Pública (clientes):** catálogo de propiedades con búsqueda y filtros, detalle con galería de fotos, formulario de contacto, WhatsApp, y páginas informativas de la empresa.
- **Administrativa (personal de la empresa):** alta, edición y baja de propiedades e imágenes, generación de ficha técnica en PDF y registro de usuarios, con permisos según el rol.

La aplicación consume la misma base de datos que otro sistema CRM de la empresa, por lo que **no se modificó la estructura de las tablas existentes**: la app se adaptó a la base de datos y no al revés.

## 2. Objetivo del proyecto
Dar a Triomphe un canal propio (app móvil y web) para mostrar su inventario de propiedades en remate, captar prospectos (leads) y permitir al personal administrar el inventario desde un solo lugar, reutilizando la información que ya maneja la empresa.

## 3. Tecnologías utilizadas
**Frontend (aplicación)**
- Ionic 8 + Angular 17 (TypeScript), con Capacitor 5 para generar la app Android a partir del mismo código web.
- Swiper (galerías de imágenes), html2canvas + jsPDF (generación de la ficha técnica en PDF).
- Estilos con SCSS, tema oscuro con acentos dorados, diseño adaptable (*responsive*) para celular y escritorio.

**Backend (API)**
- Node.js + Express 4, con Sequelize como ORM sobre MySQL (driver mysql2).
- Autenticación con JWT (jsonwebtoken) y contraseñas cifradas con bcrypt.
- Seguridad: helmet y express-rate-limit.
- Carga de imágenes con multer; envío de correos con nodemailer.
- Hospedaje en servidor Windows con IIS/iisnode (SmarterASP.NET).

**Base de datos:** MySQL, compartida con un CRM existente (tablas de propiedades, imágenes, usuarios y leads, entre otras).

## 4. Arquitectura
Arquitectura cliente-servidor en tres capas:
1. **Cliente** (Ionic/Angular) → pantallas, formularios y lógica de interfaz.
2. **API REST** (Express) → rutas, controladores, middlewares de autenticación y de roles.
3. **Base de datos MySQL** → accedida mediante modelos de Sequelize.

El cliente se comunica con la API por HTTPS. El rol del usuario se verifica **en el servidor** en cada petición protegida (la interfaz solo oculta opciones; la seguridad real está en el backend).

## 5. Módulos y pantallas principales
| Pantalla | Función |
|---|---|
| Inicio | Presentación de la empresa y accesos principales |
| Catálogo | Listado de propiedades con búsqueda, pestañas por línea de negocio (Remates, Crédito, Renta, Contado, Inversiones) y filtros (ciudad, tipo, categoría, precio, recámaras, baños) |
| Detalle de propiedad | Galería de fotos, datos de la propiedad, contacto y WhatsApp |
| Contacto / formulario de leads | Captura de prospectos asociados a una propiedad (se guardan en la tabla compartida de leads) |
| Servicios, Conócenos, Proceso, Dudas (FAQ), Términos, Aviso de privacidad | Contenido informativo |
| Administrar | Inventario para el personal: buscar, filtrar, editar y eliminar propiedades |
| Agregar / Editar propiedad | Formularios para alta y modificación de propiedades e imágenes |
| Ficha técnica | Generación de una ficha en PDF tamaño carta con logo, fotos, plano opcional, datos generales y descripción |
| Registro de usuarios | Alta de cuentas internas con rol (solo administrador) |
| Login | Acceso del personal (oculto: no aparece como botón visible para el público) |

## 6. Roles y permisos
Cuatro roles, tomados del CRM de la empresa:

| Rol | Permisos en la app |
|---|---|
| Administrador | Todo: gestionar propiedades e imágenes, registrar usuarios, generar ficha técnica |
| Asistente administrativo | Crear, editar y eliminar propiedades e imágenes |
| Coordinador de ventas | Solo consulta del inventario |
| Asesor de ventas | Solo consulta del inventario (puede tener un coordinador como supervisor) |

Al registrar un usuario, el administrador elige su rol y, si es asesor, opcionalmente su supervisor.

## 7. Seguridad
- Autenticación con token JWT con versión de token (permite invalidar sesiones).
- El usuario y su rol se consultan en la base de datos en cada petición.
- Middleware de autorización por rol en las rutas de propiedades, imágenes y registro de usuarios.
- Contraseñas cifradas; contraseña mínima de 8 caracteres en el registro.
- Cabeceras de seguridad (helmet) y límite de peticiones (rate limit).
- Acceso administrativo oculto del público (la entrada al login no es un botón visible).

## 8. Trabajo realizado (aportaciones)
- **Control de permisos por rol** en backend y app (middleware de roles, rutas protegidas, botones ocultos según permiso).
- **Selector de rol y supervisor** en el registro de usuarios.
- **Rediseño del generador de ficha técnica** a partir de un diseño propuesto: formato carta, logo, datos tomados de la base de datos, sección de plano opcional, descarga en PDF; visible solo para administradores.
- **Rediseño visual** de Inicio, Servicios, Conócenos, Proceso, tipografía y galería de la propiedad.
- **Mejoras del catálogo y de la pantalla de administración:**
  - Botón de filtros integrado en la barra de búsqueda (antes flotaba y tapaba contenido).
  - Corrección del contenido que corría por detrás del encabezado.
  - Tarjetas con datos en cuadrícula de dos columnas: Recámaras, Baños, Terreno y Construcción, con íconos propios (incluida una regadera dibujada a medida) y texto más grande.
  - La foto de la propiedad abre el detalle al hacer clic.
- **Formularios de agregar/editar** simplificados (se quitaron "Fecha del remate" y "Metros cuadrados totales").
- Adaptación de la app a la estructura de la base de datos compartida, sin alterar tablas.

## 9. Retos y decisiones
- **Base de datos compartida con un CRM en producción:** se decidió no modificar tablas y no ejecutar sincronización automática del ORM; solo se agregó a la app lo estrictamente necesario.
- **Seguridad en el servidor y no solo en la interfaz:** la validación de roles se implementó en la API.
- **Generación de PDF en el navegador:** html2canvas no soporta algunas propiedades CSS (como `object-fit`), por lo que las imágenes se renderizan como fondos y la ficha se captura a un ancho fijo.
- **Diseño adaptable:** las tarjetas se ajustan según el espacio (dos columnas en pantalla ancha, una en celular en la vista de administración).

## 10. Estado actual y pendientes
- Los cambios de control de roles en el **backend** (5 archivos) están terminados y probados con pruebas locales, pero **deben subirse juntos al servidor y reiniciarse la aplicación** para entrar en producción. La app debe compilarse después de eso.
- Los cambios de interfaz recientes requieren generar una nueva compilación de la app (web y Android).
- No se han probado en un dispositivo Android real la descarga de la ficha técnica en PDF ni el flujo completo de roles contra el servidor de producción.
- Pendiente menor conocido: en la vista de administración en celular, el botón "Eliminar" puede verse recortado.

## 11. Sugerencias para el reporte de estadías
- Incluir capturas de: Catálogo (escritorio y celular), Detalle de propiedad, Administrar, Ficha técnica en PDF, Registro de usuarios con selector de rol.
- Incluir un diagrama simple de la arquitectura (Cliente Ionic → API Express → MySQL compartida con el CRM).
- Resaltar como aportaciones: el control de roles seguro en servidor, la ficha técnica en PDF y la integración con una base de datos existente sin alterarla.
