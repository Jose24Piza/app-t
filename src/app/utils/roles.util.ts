// Roles de usuario (columna users.role). Las reglas las aplica el backend
// (middleware/roleMiddleware.js); aquí solo sirven para ocultar lo que cada
// rol no puede usar.
export const ROLES_DISPONIBLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'coordinador_ventas', label: 'Coordinador de Ventas' },
  { value: 'asesor_ventas', label: 'Asesor' },
  { value: 'asistente_administrativo', label: 'Asistente Administrativo' },
];

// Crear, editar y eliminar propiedades (e imágenes)
export const ROLES_INVENTARIO = ['admin', 'asistente_administrativo'];

// Registrar usuarios
export const ROLES_USUARIOS = ['admin'];

// Generar la ficha técnica: cualquier usuario con sesión (todos los roles)
export const ROLES_FICHA = ROLES_DISPONIBLES.map((rol) => rol.value);
