# Triomphe Bienes Raíces — App

Aplicación multiplataforma (**web y Android**) de **Triomphe Bienes Raíces**, empresa dedicada principalmente a la venta de **remates bancarios** y a otras líneas de negocio inmobiliario (crédito, renta, contado e inversiones).

Está hecha con **Ionic 8 + Angular 17** y usa **Capacitor 5** para generar la app de Android con el mismo código web.

- **Parte pública (clientes):** catálogo de propiedades con búsqueda y filtros, detalle con galería de fotos, formulario de contacto, WhatsApp y páginas informativas.
- **Parte administrativa (personal):** alta, edición y baja de propiedades e imágenes, generación de la ficha técnica en PDF y registro de usuarios, con permisos según el rol.

> La app consume la API en **https://app.triomphebienesraices.com.mx**, que comparte la base de datos MySQL con el CRM de la empresa. El código del backend **no está en este repositorio**.

---

## Tabla de contenido

- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Pantallas](#pantallas)
- [Roles y permisos](#roles-y-permisos)
- [Requisitos](#requisitos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Compilar para Android](#compilar-para-android)
- [Configuración de la API](#configuración-de-la-api)
- [Endpoints que consume la app](#endpoints-que-consume-la-app)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Scripts disponibles](#scripts-disponibles)
- [Pendientes conocidos](#pendientes-conocidos)

---

## Tecnologías

| Área | Tecnologías |
|------|-------------|
| Framework | Ionic 8, Angular 17, TypeScript 5.2 |
| Móvil | Capacitor 5 (Android) |
| Interfaz | SCSS, Bootstrap 5, Ionicons, Swiper (galerías) |
| PDF | html2canvas + jsPDF (ficha técnica) |
| Pruebas | Karma + Jasmine |
| Calidad | ESLint (angular-eslint) |

---

## Arquitectura

```
┌──────────────────────┐   HTTPS    ┌──────────────────────┐        ┌──────────────────────┐
│  App Ionic/Angular   │ ─────────► │  API REST (Express)  │ ─────► │  MySQL compartida    │
│  (web y Android)     │   JWT      │  app.triomphe...     │        │  con el CRM          │
└──────────────────────┘            └──────────────────────┘        └──────────────────────┘
```

- La app envía el token JWT en el encabezado `Authorization` en las peticiones protegidas.
- **La seguridad real está en el servidor:** el backend valida el rol en cada petición. La app solo oculta las opciones que el rol no puede usar.
- Como la base de datos se comparte con un CRM en producción, **no se modifica la estructura de las tablas**: la app se adapta a la base de datos.

---

## Pantallas

| Ruta | Pantalla | Descripción |
|------|----------|-------------|
| `/inicio` | Inicio | Presentación de la empresa y accesos principales |
| `/catalogo` | Catálogo | Propiedades con búsqueda, pestañas por línea de negocio (Remates, Crédito, Renta, Contado, Inversiones) y filtros (ciudad, tipo, categoría, precio, recámaras, baños) |
| `/propiedad/:clave` | Detalle | Galería de fotos, datos de la propiedad, contacto y WhatsApp |
| `/contacto` | Contacto | Formulario de prospectos (leads) |
| `/servicios`, `/conocenos`, `/proceso`, `/dudas` | Informativas | Servicios, la empresa, proceso de compra y preguntas frecuentes |
| `/terminos`, `/aviso` | Legales | Términos y aviso de privacidad |
| `/logis` | Login | Acceso del personal (no aparece como botón visible para el público) |
| `/administrar` | Administrar | Inventario: buscar, filtrar, editar y eliminar propiedades |
| `/agregar`, `/editar/:clave` | Formularios | Alta y edición de propiedades e imágenes |
| `/ficha-tecnica/:clave` | Ficha técnica | PDF tamaño carta con logo, fotos, plano opcional, datos generales y descripción |
| `/regis` | Registro | Alta de usuarios internos con rol y supervisor |

---

## Roles y permisos

Los roles vienen del CRM de la empresa y están definidos en `src/app/utils/roles.util.ts`.

| Rol | Valor | Permisos |
|-----|-------|----------|
| Administrador | `admin` | Todo: propiedades e imágenes, registro de usuarios y ficha técnica |
| Asistente administrativo | `asistente_administrativo` | Crear, editar y eliminar propiedades e imágenes |
| Coordinador de ventas | `coordinador_ventas` | Solo consulta del inventario |
| Asesor de ventas | `asesor_ventas` | Solo consulta del inventario; puede tener un coordinador como supervisor |

---

## Requisitos

- **Node.js** 18 o superior y **npm**
- **Ionic CLI** (opcional, recomendado): `npm install -g @ionic/cli`
- Para Android: **Android Studio** con el SDK de Android (API mínima 22) y **JDK 17**

---

## Instalación y ejecución

```bash
git clone https://github.com/Jose24Piza/app-t.git
cd app-t
npm install
```

Para levantar la app en el navegador:

```bash
npm start          # ng serve → http://localhost:4200
# o, con Ionic CLI:
ionic serve        # → http://localhost:8100
```

---

## Compilar para Android

```bash
npm run build              # Compila la app web en la carpeta www/
npx cap sync android       # Copia www/ y los plugins al proyecto Android
npx cap open android       # Abre el proyecto en Android Studio
```

Desde Android Studio puedes ejecutar la app en un emulador o dispositivo, o generar el APK/AAB en **Build → Generate Signed Bundle / APK**.

> Cada vez que cambies código web, repite `npm run build` y `npx cap sync android` antes de volver a compilar en Android Studio.

---

## Configuración de la API

La URL del backend está en `src/environments/`:

| Archivo | Uso | `apiUrl` |
|---------|-----|----------|
| `environment.ts` | Desarrollo | `https://app.triomphebienesraices.com.mx` |
| `environment.prod.ts` | Producción | `https://app.triomphebienesraices.com.mx` |

Para usar un backend local, cambia `apiUrl` en `environment.ts` (por ejemplo `http://localhost:3000`).

---

## Endpoints que consume la app

| Método | Endpoint | Uso |
|--------|----------|-----|
| `POST` | `/api/auth/login` | Inicio de sesión |
| `POST` | `/api/auth/register` | Registro de usuarios (admin) |
| `GET` | `/api/auth/coordinadores` | Lista de coordinadores para asignar supervisor |
| `GET` | `/api/properties` | Listado de propiedades (con filtros) |
| `GET` | `/api/properties/:clave` | Detalle de una propiedad |
| `POST` / `PUT` / `DELETE` | `/api/properties[/:clave]` | Alta, edición y baja de propiedades |
| `POST` / `DELETE` | `/api/properties/:clave/images[/:id]` | Subir y eliminar imágenes |
| `PUT` | `/api/properties/:clave/images/:id/cover` | Elegir la imagen de portada |
| `PUT` | `/api/properties/:clave/images/reorder` | Reordenar imágenes |
| `POST` | `/api/leads` | Registrar un prospecto |
| `POST` | `/send-email` | Enviar el formulario de contacto por correo |

---

## Estructura del proyecto

```
app-t/
├── android/                    Proyecto nativo de Android (Capacitor)
├── src/
│   ├── app/
│   │   ├── inicio/ catalogo/ propiedad/ contacto/ …   Páginas públicas
│   │   ├── administrar/ agregar/ editar/              Gestión de inventario
│   │   ├── ficha-tecnica/                             Generación de la ficha en PDF
│   │   ├── logis/ regis/                              Login y registro de usuarios
│   │   ├── servicios/pdf.service.ts                   Servicio de generación de PDF
│   │   ├── utils/                                     Roles, precios, etiquetas y WhatsApp
│   │   ├── auth.service.ts / auth.guard.ts            Autenticación y protección de rutas
│   │   ├── servicio-backend.service.ts                Llamadas a la API de propiedades y leads
│   │   └── email.service.ts                           Envío de correos de contacto
│   ├── assets/                 Imágenes, íconos y logotipos
│   ├── environments/           URL de la API por entorno
│   └── theme/                  Variables de tema (oscuro con acentos dorados)
├── capacitor.config.ts         Configuración de Capacitor
├── angular.json                Configuración de Angular (salida en www/)
└── package.json
```

---

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm start` | Servidor de desarrollo (`ng serve`) |
| `npm run build` | Compila la app en `www/` |
| `npm run watch` | Compila en modo desarrollo y vuelve a compilar al detectar cambios |
| `npm test` | Pruebas unitarias con Karma + Jasmine |
| `npm run lint` | Revisión de código con ESLint |

---

## Pendientes conocidos

- Probar en un dispositivo Android real la descarga de la ficha técnica en PDF y el flujo completo de roles contra producción.
- En la vista de administración en celular, el botón **Eliminar** puede verse recortado.
- Antes de publicar en Google Play conviene:
  - cambiar el identificador `io.ionic.starter` (en `capacitor.config.ts` y `android/app/build.gradle`) por uno propio, como `mx.com.triomphebienesraices.app`;
  - desactivar `webContentsDebuggingEnabled` y `allowMixedContent` en `capacitor.config.ts`.

Más detalle técnico en [`Resumen_App_Triomphe_Estadias.md`](./Resumen_App_Triomphe_Estadias.md).
