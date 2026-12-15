# Tablas de la base de datos — Triomphe

Estructura de la base de datos MySQL que comparten el CRM (repositorio `RBancariiosT`) y la app (`app-t`). Se obtuvo de los modelos de Sequelize en `server/src/models/` del CRM.

- **PK**: llave primaria · **FK**: llave foránea · **AI**: autoincremental
- **Nulo**: "Sí" si la columna acepta valores vacíos (`NULL`).
- `TINYINT(1)` es el tipo que usa MySQL para valores verdadero/falso (booleanos).
- Las tablas marcadas con ⭐ son las que usa la app `app-t`.

## Contenido

1. [`users`](#users) ⭐ — Usuarios del sistema (personal de la empresa) y sus roles.
2. [`properties`](#properties) ⭐ — Inventario de propiedades.
3. [`images`](#images) ⭐ — Fotos de cada propiedad (alojadas en Cloudinary).
4. [`leads`](#leads) ⭐ — Prospectos captados desde el sitio, la app o el CRM.
5. [`lead_notes`](#lead_notes) — Notas escritas sobre un prospecto.
6. [`analytics`](#analytics) — Eventos de visitas y tráfico del sitio.
7. [`job_positions`](#job_positions) — Vacantes publicadas en la bolsa de trabajo.
8. [`job_applications`](#job_applications) — Postulaciones a las vacantes.
9. [`feedback`](#feedback) — Mensajes del buzón de sugerencias.
10. [`property_alerts`](#property_alerts) — Alertas de propiedades y lista de espera de clientes.
11. [`audit_logs`](#audit_logs) — Bitácora de auditoría de las acciones del personal.
12. [`property_status_history`](#property_status_history) — Historial de cambios de estatus de cada propiedad.
13. [`testimonials`](#testimonials) — Testimonios de clientes.
14. [`campaigns`](#campaigns) — Campañas de marketing (origen de los prospectos).
15. [`lead_properties`](#lead_properties) — Relación entre prospectos y propiedades de interés.
16. [`activities`](#activities) — Actividades registradas sobre un prospecto (llamadas, mensajes, cambios…).
17. [`appointments`](#appointments) — Citas agendadas con prospectos.
18. [`deals`](#deals) — Negocios (ventas) cerrados o en proceso.
19. [`settings`](#settings) — Configuración general del sitio (clave-valor).
20. [`user_sessions`](#user_sessions) — Sesiones activas de los usuarios.

---

## <a id="users"></a>1. `users` ⭐

Usuarios del sistema (personal de la empresa) y sus roles.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `name` | VARCHAR(100) | No |  |  |
| `email` | VARCHAR(150) | No |  |  |
| `password` | VARCHAR(255) | No |  |  |
| `role` | ENUM(admin, coordinador_ventas, asesor_ventas, asistente_administrativo) | Sí | asistente_administrativo |  |
| `isActive` | TINYINT(1) | Sí | true |  |
| `profilePhoto` | VARCHAR(500) | Sí |  | URL de foto de perfil en Cloudinary |
| `lastLogin` | DATETIME | Sí |  |  |
| `tokenVersion` | INTEGER | No | 0 | Se incrementa al cambiar password/rol/desactivar — invalida JWT ya emitidos |
| `supervisorId` | INTEGER | Sí |  | **FK** → `users.id`. Coordinador de ventas que supervisa a este usuario (solo aplica a asesor_ventas) |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="properties"></a>2. `properties` ⭐

Inventario de propiedades.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `title` | VARCHAR(200) | No |  |  |
| `description` | TEXT | Sí |  |  |
| `price` | DECIMAL(12,2) | Sí |  |  |
| `city` | ENUM(juarez, chihuahua, queretaro) | No |  |  |
| `state` | VARCHAR(100) | Sí |  | Estado de la república (texto libre, no ligado al ENUM de city) |
| `type` | ENUM(casa, departamento, terreno, local, bodega) | No |  |  |
| `category` | ENUM(remate, renta, compra_venta, contado, credito) | No | remate | Categoría comercial de la propiedad |
| `businessLine` | ENUM(remate, credito, renta, contado, inversion) | No | remate | Línea de negocio comercial de la propiedad (5 secciones públicas de /propiedades) |
| `status` | ENUM(disponible, en_revision, apartado, vendido, de_vuelta) | Sí | disponible |  |
| `squareMeters` | DECIMAL(8,2) | Sí |  |  |
| `terrainMeters` | DECIMAL(8,2) | Sí |  |  |
| `constructionMeters` | DECIMAL(8,2) | Sí |  |  |
| `bedrooms` | INTEGER | Sí |  |  |
| `bathrooms` | INTEGER | Sí |  |  |
| `halfBathrooms` | INTEGER | Sí |  | Baños incompletos |
| `address` | VARCHAR(255) | Sí |  |  |
| `colonia` | VARCHAR(150) | Sí |  | Fraccionamiento/Colonia |
| `propertyNumber` | VARCHAR(20) | Sí |  | Número de la casa/lote, ej. 2512 — distinto de `code` (código interno) |
| `postalCode` | VARCHAR(10) | Sí |  |  |
| `auctionDate` | DATETIME | Sí |  | Fecha del remate |
| `views` | INTEGER | Sí | 0 |  |
| `isFeatured` | TINYINT(1) | Sí | false | Destacar en el sitio público |
| `isPromoted` | TINYINT(1) | Sí | false | Propiedad estrella — solo una activa a la vez |
| `slug` | VARCHAR(255) | Sí |  | URL amigable para SEO |
| `acquisitionStage` | ENUM(sin_proceso, documentacion, avaluo, negociacion, firma, entrega) | Sí | sin_proceso | Etapa del proceso de adquisición visible al público |
| `internalNotes` | TEXT | Sí |  | Notas internas — solo visibles para administradores |
| `code` | VARCHAR(50) | Sí |  | Código interno de Triomphe, ej. JRCH-0164 |
| `lot` | VARCHAR(20) | Sí |  | Lote — columna "LT" en la hoja de inventario |
| `block` | VARCHAR(20) | Sí |  | Manzana — columna "MZ" en la hoja de inventario |
| `portfolio` | VARCHAR(20) | Sí |  |  |
| `legalProcessType` | ENUM(cesion, dacion, adjudicacion, escritura) | Sí |  | Tipo de proceso legal de adquisición (columna COFINAVIT/VIABILIDAD/TIPO) |
| `cofinavit` | DECIMAL(12,2) | Sí |  | Monto Cofinavit |
| `viabilidad` | VARCHAR(150) | Sí |  |  |
| `tipo` | VARCHAR(150) | Sí |  | Tipo (proceso legal) — texto libre, distinto de `type` (tipo de inmueble) |
| `template` | VARCHAR(50) | Sí |  | Plantilla — texto libre, no booleano |
| `cadastralPlan` | VARCHAR(50) | Sí |  | Plano catastral — texto libre, no booleano |
| `photoType` | VARCHAR(50) | Sí |  | Tipo de foto — texto libre, no booleano |
| `technicalSheet` | VARCHAR(50) | Sí |  | Ficha técnica — texto libre, no booleano |
| `zoneType` | VARCHAR(50) | Sí |  |  |
| `utility` | DECIMAL(12,2) | Sí |  | Utilidad — se captura a mano, no se calcula automáticamente |
| `zone` | VARCHAR(50) | Sí |  |  |
| `waterDebt` | VARCHAR(50) | Sí |  | Adeudo de agua |
| `electricityDebt` | VARCHAR(50) | Sí |  | Adeudo de luz |
| `propertyTaxDebt` | VARCHAR(50) | Sí |  | Adeudo predial |
| `debtsUpdateDate` | DATETIME | Sí |  | Fecha de actualización de los 3 adeudos (agua/luz/predial) |
| `commercialPrice1` | DECIMAL(12,2) | Sí |  | Primer precio de avalúo comercial capturado |
| `commercialPrice1Date` | DATETIME | Sí |  |  |
| `showLocationInfo` | TINYINT(1) | No | true | Mostrar dirección exacta/número/código postal en la página pública. Ciudad/estado/tipo/categoría/colonia son estructurales y siempre se muestran, sin importar esto (ver PropertyDetailPage.jsx y el apartado "Dirección exacta" en PropertyFormPage.jsx) |
| `showDetailsInfo` | TINYINT(1) | No | true | Mostrar m²/recámaras/baños (Detalles) en la página pública |
| `showAuctionInfo` | TINYINT(1) | No | true | Mostrar el panel de precio e historial (Remate y estatus) en la página pública |
| `showLegalInfo` | TINYINT(1) | No | true | Reservado — Datos catastrales y legales no se muestran hoy en ningún lado |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="images"></a>3. `images` ⭐

Fotos de cada propiedad (alojadas en Cloudinary).

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `url` | VARCHAR(500) | No |  |  |
| `filename` | VARCHAR(255) | No |  |  |
| `order` | INTEGER | Sí | 0 | Orden de aparición en la galería |
| `isCover` | TINYINT(1) | Sí | false | Imagen principal de la propiedad |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |
| `propertyId` | INTEGER | Sí |  | **FK** → `properties.id` |

## <a id="leads"></a>4. `leads` ⭐

Prospectos captados desde el sitio, la app o el CRM.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `name` | VARCHAR(100) | No |  |  |
| `email` | VARCHAR(150) | Sí |  |  |
| `phone` | VARCHAR(20) | Sí |  |  |
| `message` | TEXT | Sí |  |  |
| `type` | ENUM(contacto, cita, informacion, asesoria_financiera, propiedades_similares, vender_propiedad, otro, comprar_propiedad, rentar_propiedad, invertir_remates) | Sí | contacto |  |
| `status` | ENUM(nuevo, contactado, cerrado, descartado) | Sí | nuevo |  |
| `pipelineStage` | ENUM(nuevo, contactado, interesado, cita_agendada, cita_realizada, cita_con_seguimiento, negociacion, venta_realizada, no_interesado, lista_espera) | No | nuevo |  |
| `campaignId` | INTEGER | Sí |  | **FK** → `campaigns.id` |
| `businessLine` | ENUM(remate, credito, renta, contado, inversion) | Sí |  |  |
| `assignedToUserId` | INTEGER | Sí |  | **FK** → `users.id` |
| `createdByUserId` | INTEGER | Sí |  | **FK** → `users.id` |
| `assignedAt` | DATETIME | Sí |  |  |
| `closeReason` | ENUM(compro, no_respondio, sin_presupuesto, compro_competencia, solo_info, perdio_interes, otro) | Sí |  |  |
| `closeReasonDetail` | TEXT | Sí |  |  |
| `appointmentDate` | DATETIME | Sí |  | Fecha solicitada para cita (deprecado, ver modelo Appointment) |
| `notes` | TEXT | Sí |  | Notas internas del agente |
| `source` | ENUM(google, facebook, whatsapp, directo, referido, otro) | No | directo |  |
| `paymentMethod` | ENUM(credito_hipotecario, contado) | Sí |  |  |
| `budgetAmount` | DECIMAL(12,2) | Sí |  |  |
| `budgetNotSpecified` | TINYINT(1) | No | false |  |
| `firstContactDate` | DATE | Sí |  | Fecha en que el prospecto contactó por primera vez (puede ser anterior a createdAt) |
| `searchCity` | ENUM(juarez, chihuahua, queretaro) | Sí |  | Ciudad de interés para su búsqueda. null = sin especificar. |
| `searchZone` | VARCHAR(150) | Sí |  | Colonia/zona específica de interés, texto libre. |
| `desiredType` | ENUM(casa, departamento, terreno, local, bodega) | Sí |  | Tipo de propiedad que busca. |
| `minBedrooms` | INTEGER | Sí |  | Recámaras mínimas deseadas. |
| `minBathrooms` | INTEGER | Sí |  | Baños mínimos deseados. |
| `desiredFeatures` | TEXT | Sí |  | Características deseadas en texto libre, ej. "con cochera, una planta". |
| `urgency` | ENUM(inmediata, 1_3_meses, 3_6_meses, mas_6_meses) | Sí |  | Urgencia/tiempo estimado para realizar la operación. null = sin preguntar. |
| `utmMedium` | VARCHAR(100) | Sí |  | utm_medium de la URL de origen. null si no venía en la URL. |
| `utmCampaign` | VARCHAR(150) | Sí |  | utm_campaign de la URL de origen — también se usa para auto-vincular campaignId. |
| `utmContent` | VARCHAR(150) | Sí |  | utm_content de la URL de origen. null si no venía en la URL. |
| `landingPageUrl` | VARCHAR(500) | Sí |  | Página exacta donde se envió el formulario (Referer del request), capturada automáticamente. |
| `phoneNormalized` | VARCHAR(10) | Sí |  | Único |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |
| `propertyId` | INTEGER | Sí |  | **FK** → `properties.id` |

## <a id="lead_notes"></a>5. `lead_notes`

Notas escritas sobre un prospecto.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `leadId` | INTEGER | No |  | **FK** → `leads.id` |
| `content` | TEXT | No |  |  |
| `authorName` | VARCHAR(100) | Sí |  |  |
| `userId` | INTEGER | Sí |  | **FK** → `users.id` |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="analytics"></a>6. `analytics`

Eventos de visitas y tráfico del sitio.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `event` | ENUM(page_view, property_view, property_search, property_filter, whatsapp_click, phone_click, email_click, property_share, technical_sheet_download, contact, download) | No |  |  |
| `ip` | VARCHAR(45) | Sí |  |  |
| `userAgent` | VARCHAR(500) | Sí |  |  |
| `referrer` | VARCHAR(500) | Sí |  |  |
| `visitorId` | CHAR(36) | Sí |  | UUID anónimo del visitante (localStorage del cliente) — no es información personal. |
| `sessionId` | CHAR(36) | Sí |  | UUID de sesión — se rota tras 30 min de inactividad (ver analytics.js del cliente). |
| `path` | VARCHAR(255) | Sí |  | Ruta pública donde ocurrió el evento, ej. /propiedades/casa-polanco. |
| `referrerHost` | VARCHAR(255) | Sí |  | Solo el host del referrer (ej. "google.com") — nunca la URL completa. |
| `utmSource` | VARCHAR(150) | Sí |  |  |
| `utmMedium` | VARCHAR(150) | Sí |  |  |
| `utmCampaign` | VARCHAR(150) | Sí |  |  |
| `utmContent` | VARCHAR(150) | Sí |  |  |
| `device` | ENUM(desktop, mobile, tablet, unknown) | Sí |  | Resuelto en el servidor a partir del User-Agent — nunca lo manda el cliente. |
| `browser` | VARCHAR(30) | Sí |  |  |
| `os` | VARCHAR(30) | Sí |  |  |
| `isBot` | TINYINT(1) | No | false | Marcado (no descartado) cuando el User-Agent coincide con un bot conocido. |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |
| `propertyId` | INTEGER | Sí |  | **FK** → `properties.id` |

## <a id="job_positions"></a>7. `job_positions`

Vacantes publicadas en la bolsa de trabajo.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `title` | VARCHAR(150) | No |  |  |
| `description` | TEXT | No |  |  |
| `requirements` | TEXT | No |  |  |
| `benefits` | TEXT | Sí |  |  |
| `city` | ENUM(juarez, chihuahua, queretaro, todas) | Sí | todas |  |
| `type` | ENUM(tiempo_completo, medio_tiempo, por_comision) | Sí | por_comision |  |
| `status` | ENUM(activa, cerrada, pausada) | Sí | activa |  |
| `isUrgent` | TINYINT(1) | Sí | false |  |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="job_applications"></a>8. `job_applications`

Postulaciones a las vacantes.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `name` | VARCHAR(100) | No |  |  |
| `email` | VARCHAR(150) | No |  |  |
| `phone` | VARCHAR(20) | No |  |  |
| `city` | ENUM(juarez, chihuahua, queretaro, otra) | No |  |  |
| `experience` | ENUM(sin_experiencia, menos_1_año, 1_3_años, mas_3_años) | No |  |  |
| `hasVehicle` | TINYINT(1) | Sí | false |  |
| `motivation` | TEXT | Sí |  |  |
| `status` | ENUM(nueva, en_revision, entrevista, aceptada, rechazada) | Sí | nueva |  |
| `notes` | TEXT | Sí |  |  |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |
| `jobPositionId` | INTEGER | Sí |  | **FK** → `job_positions.id` |

## <a id="feedback"></a>9. `feedback`

Mensajes del buzón de sugerencias.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `category` | ENUM(queja, comentario, sugerencia) | No | comentario |  |
| `name` | VARCHAR(100) | No |  |  |
| `email` | VARCHAR(150) | No |  |  |
| `subject` | VARCHAR(200) | No |  |  |
| `message` | TEXT | No |  |  |
| `status` | ENUM(nuevo, leido) | Sí | nuevo |  |
| `notes` | TEXT | Sí |  | Notas internas del equipo |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="property_alerts"></a>10. `property_alerts`

Alertas de propiedades y lista de espera de clientes.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `name` | VARCHAR(100) | No |  |  |
| `email` | VARCHAR(150) | Sí |  |  |
| `phone` | VARCHAR(20) | Sí |  | Para notificaciones por WhatsApp |
| `city` | ENUM(juarez, chihuahua, queretaro) | Sí |  | null = cualquier ciudad |
| `type` | ENUM(casa, departamento, terreno, local, bodega) | Sí |  | null = cualquier tipo |
| `minPrice` | DECIMAL(15,2) | Sí |  | null = sin límite inferior de precio |
| `maxPrice` | DECIMAL(15,2) | Sí |  | null = sin límite de precio |
| `source` | ENUM(public, staff) | No | public |  |
| `businessLine` | ENUM(remate, credito, renta, contado, inversion) | Sí |  | null = cualquier línea de negocio |
| `state` | VARCHAR(100) | Sí |  | Estado de la república (texto libre), como Property.state |
| `token` | VARCHAR(64) | No |  |  |
| `isActive` | TINYINT(1) | Sí | true |  |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="audit_logs"></a>11. `audit_logs`

Bitácora de auditoría de las acciones del personal.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `userId` | INTEGER | Sí |  |  |
| `userEmail` | VARCHAR(150) | Sí |  |  |
| `userName` | VARCHAR(100) | Sí |  |  |
| `action` | ENUM(create, update, delete, login, logout, export) | No |  |  |
| `resource` | VARCHAR(50) | No |  |  |
| `resourceId` | INTEGER | Sí |  |  |
| `detail` | TEXT | Sí |  | JSON con info adicional |
| `ip` | VARCHAR(45) | Sí |  |  |
| `result` | VARCHAR(10) | No | success |  |
| `createdAt` | DATETIME | No |  |  |

## <a id="property_status_history"></a>12. `property_status_history`

Historial de cambios de estatus de cada propiedad.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `propertyId` | INTEGER | No |  | **FK** → `properties.id` |
| `fromStatus` | ENUM(disponible, en_revision, apartado, vendido, de_vuelta) | Sí |  |  |
| `toStatus` | ENUM(disponible, en_revision, apartado, vendido, de_vuelta) | No |  |  |
| `userName` | VARCHAR(100) | Sí |  |  |
| `changeType` | ENUM(status, price) | No | status |  |
| `fromPrice` | DECIMAL(15,2) | Sí |  |  |
| `toPrice` | DECIMAL(15,2) | Sí |  |  |
| `createdAt` | DATETIME | No |  |  |

## <a id="testimonials"></a>13. `testimonials`

Testimonios de clientes.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `clientName` | VARCHAR(150) | No |  |  |
| `clientRole` | VARCHAR(100) | Sí |  | Ej: Inversionista, Comprador |
| `clientCity` | ENUM(juarez, chihuahua, queretaro) | Sí |  |  |
| `testimonialText` | TEXT | No |  |  |
| `beforeImageUrl` | VARCHAR(500) | Sí |  |  |
| `beforeImageFilename` | VARCHAR(300) | Sí |  |  |
| `afterImageUrl` | VARCHAR(500) | Sí |  |  |
| `afterImageFilename` | VARCHAR(300) | Sí |  |  |
| `rating` | INTEGER | Sí | 5 |  |
| `status` | ENUM(pendiente, publicado, archivado) | Sí | pendiente |  |
| `propertyId` | INTEGER | Sí |  | **FK** → `properties.id` |
| `order` | INTEGER | Sí | 0 |  |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="campaigns"></a>14. `campaigns`

Campañas de marketing (origen de los prospectos).

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `platform` | ENUM(facebook, google, instagram, tiktok, otro) | No |  |  |
| `name` | VARCHAR(150) | No |  |  |
| `startDate` | DATETIME | No |  |  |
| `endDate` | DATETIME | Sí |  |  |
| `budget` | DECIMAL(12,2) | Sí |  |  |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="lead_properties"></a>15. `lead_properties`

Relación entre prospectos y propiedades de interés.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `leadId` | INTEGER | No |  | **FK** → `leads.id`, Único |
| `propertyId` | INTEGER | No |  | **FK** → `properties.id`, Único |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="activities"></a>16. `activities`

Actividades registradas sobre un prospecto (llamadas, mensajes, cambios…).

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `leadId` | INTEGER | No |  | **FK** → `leads.id` |
| `type` | ENUM(llamada, whatsapp, email, visita, nota, sistema, reasignacion) | No |  |  |
| `content` | TEXT | No |  |  |
| `userId` | INTEGER | Sí |  | **FK** → `users.id` |
| `previousAssignedToUserId` | INTEGER | Sí |  |  |
| `newAssignedToUserId` | INTEGER | Sí |  |  |
| `occurredAt` | DATETIME | No | {} |  |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="appointments"></a>17. `appointments`

Citas agendadas con prospectos.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `leadId` | INTEGER | No |  | **FK** → `leads.id` |
| `propertyId` | INTEGER | Sí |  | **FK** → `properties.id` |
| `scheduledAt` | DATETIME | No |  |  |
| `status` | ENUM(programada, confirmada, completada, no_show, cancelada) | Sí | programada |  |
| `outcome` | TEXT | Sí |  |  |
| `rescheduledFromId` | INTEGER | Sí |  | **FK** → `appointments.id` |
| `createdByUserId` | INTEGER | Sí |  | **FK** → `users.id` |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="deals"></a>18. `deals`

Negocios (ventas) cerrados o en proceso.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `leadId` | INTEGER | No |  | **FK** → `leads.id` |
| `propertyId` | INTEGER | No |  | **FK** → `properties.id` |
| `amount` | DECIMAL(12,2) | No |  |  |
| `closedAt` | DATETIME | No |  |  |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="settings"></a>19. `settings`

Configuración general del sitio (clave-valor).

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `key` | VARCHAR(100) | No |  | **PK** |
| `value` | TEXT | Sí |  |  |
| `updatedByUserId` | INTEGER | Sí |  | **FK** → `users.id` |
| `createdAt` | DATETIME | No |  |  |
| `updatedAt` | DATETIME | No |  |  |

## <a id="user_sessions"></a>20. `user_sessions`

Sesiones activas de los usuarios.

| Columna | Tipo | Nulo | Valor por defecto | Descripción |
|---|---|:---:|---|---|
| `id` | INTEGER | No |  | **PK**, AI |
| `userId` | INTEGER | No |  | **FK** → `users.id` |
| `userAgent` | VARCHAR(255) | Sí |  | User-Agent crudo, para poder re-derivar device/browser si el clasificador mejora |
| `device` | VARCHAR(50) | Sí |  | Derivado del User-Agent al crear la sesión — ver utils/userAgentInfo.js |
| `browser` | VARCHAR(50) | Sí |  |  |
| `ip` | VARCHAR(45) | Sí |  | IPv4 o IPv6 — resuelta vía resolveClientIp() (rateLimitMiddleware.js) |
| `lastActivity` | DATETIME | No | {} | Se actualiza con throttling (ver sessionService.touchActivity), no en cada request |
| `expiresAt` | DATETIME | No |  | Espeja la expiración del JWT emitido para esta sesión (JWT_EXPIRES_IN) |
| `revokedAt` | DATETIME | Sí |  | null = sesión activa. Se marca al cerrar sesión individualmente, "cerrar las demás", o cualquier bump de tokenVersion (password/rol/desactivación) |
| `createdAt` | DATETIME | No |  |  |
