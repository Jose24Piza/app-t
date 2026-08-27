// src/app/utils/precio.util.ts
//
// precioV/precioM se guardan como STRING en la base de datos (models/propiedad.js
// del backend). El formulario de agregar/editar (formatoNumeroV/formatoNumeroM)
// le agrega comas de miles MIENTRAS SE ESCRIBE para que se vea bien, pero ese
// mismo string con comas es el que termina guardado tal cual (ej. "2,700,000").
//
// El pipe `number` de Angular exige un valor numérico válido: "2,700,000" no lo
// es (Number("2,700,000") es NaN por la coma), así que el pipe lanza
// InvalidPipeArgumentError y el precio simplemente no se muestra.
//
// Estas dos funciones evitan el problema en ambos sentidos:
// - limpiarPrecio: deja solo dígitos/punto, para GUARDAR un valor limpio.
// - formatearPrecio: limpia y le vuelve a poner separador de miles, para MOSTRAR
//   el precio sin importar si el dato ya guardado trae comas o no.

export function limpiarPrecio(valor: string | number | null | undefined): string {
  if (valor === null || valor === undefined) return '';
  return String(valor).replace(/[^0-9.]/g, '');
}

export function formatearPrecio(valor: string | number | null | undefined): string {
  const limpio = limpiarPrecio(valor);
  if (limpio === '') return '0';
  const numero = Number(limpio);
  if (isNaN(numero)) return '0';
  return numero.toLocaleString('en-US');
}
