// src/app/utils/whatsapp.util.ts
// Número de contacto general por defecto (oficina Juárez) para los botones
// flotantes de WhatsApp (servicios, propiedad, contacto) — mismo número que ya
// usaba el botón rápido de cada tarjeta del catálogo (ver
// catalogo.page.ts:generarWhatsAppUrl) y el que aparece en Avisos/Términos.
// Los otros dos números de oficina (Chihuahua, Querétaro) solo se muestran
// como enlaces informativos en la página de Contacto.
export const WHATSAPP_NUMBER = '526565792750';

// Abre WhatsApp Web/App en una pestaña nueva con un mensaje ya escrito.
export function abrirWhatsApp(mensaje: string, numero: string = WHATSAPP_NUMBER): void {
  const encodedMessage = encodeURIComponent(mensaje);
  window.open(`https://wa.me/${numero}?text=${encodedMessage}`, '_blank');
}
