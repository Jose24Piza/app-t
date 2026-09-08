// src/app/utils/propiedad-labels.util.ts
// Traduce los valores de los ENUM de la tabla "properties" (MySQL) a texto legible
// para mostrar en catálogo/propiedad/administrar/ficha-tecnica. Ver
// server/models/mysql/Property.js para la lista exacta de valores válidos.

const CITY_LABELS: Record<string, string> = {
  juarez: 'Ciudad Juárez',
  chihuahua: 'Chihuahua',
  queretaro: 'Querétaro',
};

const TYPE_LABELS: Record<string, string> = {
  casa: 'Casa',
  departamento: 'Departamento',
  terreno: 'Terreno',
  local: 'Local',
  bodega: 'Bodega',
};

// Coincide con el ENUM real de la tabla "properties" en producción
// (confirmado en phpMyAdmin) — antes estos mapas tenían valores que nunca
// existieron en las columnas reales.
const CATEGORY_LABELS: Record<string, string> = {
  remate: 'Remate',
  renta: 'Renta',
  compra_venta: 'Compra/Venta',
};

const BUSINESS_LINE_LABELS: Record<string, string> = {
  remate: 'Remate',
  credito: 'Crédito',
  renta: 'Renta',
  contado: 'Contado',
  inversion: 'Inversión',
};

const STATUS_LABELS: Record<string, string> = {
  disponible: 'Disponible',
  apartado: 'Apartado',
  vendido: 'Vendido',
};

const ACQUISITION_STAGE_LABELS: Record<string, string> = {
  sin_proceso: 'Sin proceso',
  documentacion: 'Documentación',
  avaluo: 'Avalúo',
  negociacion: 'Negociación',
  firma: 'Firma',
  entrega: 'Entrega',
};

const traducir = (mapa: Record<string, string>, valor: string | null | undefined): string =>
  (valor && mapa[valor]) || valor || '';

export const cityLabel = (valor: string | null | undefined) => traducir(CITY_LABELS, valor);
export const typeLabel = (valor: string | null | undefined) => traducir(TYPE_LABELS, valor);
export const categoryLabel = (valor: string | null | undefined) => traducir(CATEGORY_LABELS, valor);
export const businessLineLabel = (valor: string | null | undefined) => traducir(BUSINESS_LINE_LABELS, valor);
export const statusLabel = (valor: string | null | undefined) => traducir(STATUS_LABELS, valor);
export const acquisitionStageLabel = (valor: string | null | undefined) => traducir(ACQUISITION_STAGE_LABELS, valor);

// Ciudades disponibles para selects fijos (ya no hay catálogo dinámico de
// estados/ciudades — ver AskUserQuestion "Ciudades" en la migración a MySQL).
export const CIUDADES_DISPONIBLES = [
  { value: 'juarez', label: 'Ciudad Juárez' },
  { value: 'chihuahua', label: 'Chihuahua' },
  { value: 'queretaro', label: 'Querétaro' },
];

// Listas fijas para los selects de filtros (catálogo/administrar), a partir de
// los mismos mapas de arriba — así no se duplican los valores de los ENUM.
export const TIPOS_DISPONIBLES = Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }));
export const CATEGORIAS_DISPONIBLES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));
export const BUSINESS_LINES_DISPONIBLES = Object.entries(BUSINESS_LINE_LABELS).map(([value, label]) => ({ value, label }));
export const ESTATUS_DISPONIBLES = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));

// Umbrales típicos de recámaras/baños para el filtro "N o más" (patrón común en
// portales inmobiliarios: Zillow, Inmuebles24, Vivanuncios).
export const RECAMARAS_DISPONIBLES = [1, 2, 3, 4];
export const BANOS_DISPONIBLES = [1, 2, 3];

// Devuelve la imagen de portada de una propiedad (o la primera si ninguna está
// marcada como portada), o null si no tiene fotos. `images` viene del include de
// Sequelize (ver propertyController.js), ordenado por "order".
export const imagenPortada = (images: any[] | null | undefined): string | null => {
  if (!images || images.length === 0) return null;
  const portada = images.find((img) => img.isCover);
  return (portada || images[0]).url;
};
