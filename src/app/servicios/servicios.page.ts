import { Component, OnInit } from '@angular/core';

// Cada una de las 4 tarjetas de servicio abre un formulario distinto (mismo
// modal, campos diferentes según "tipoFormulario"). Los campos obligatorios
// (marcados con * en el diseño) se validan en validateForm() según el tipo.
type TipoFormulario = 'vender' | 'comprar' | 'asesoria' | 'credito';

@Component({
  selector: 'app-servicios',
  templateUrl: './servicios.page.html',
  styleUrls: ['./servicios.page.scss'],
})
export class ServiciosPage implements OnInit {

  // ===== Modal de "solicitar información" (mismo formato que el formulario de Contacto) =====
  isModalOpen: boolean = false;
  servicioSeleccionado: string = '';
  tipoFormulario: TipoFormulario = 'vender';

  formData: any = {
    // Comunes a los 4 formularios
    name: '',
    phone: '',
    email: '',
    message: '',
    // Botón 1 — Corretaje, compra y venta (vender)
    direccion: '',
    escrituras: '',
    monto: '',
    // Botón 2 — Intermediación en cesiones (comprar)
    ciudad: '',
    formaPago: '',
    presupuesto: '',
    tipoPropiedad: '',
    // Botón 3 — Asesorías
    tipoAsesoria: '',
    ayuda: '',
    // Botón 4 — Especializados en crédito hipotecario
    ciudadPropiedad: '',
    proceso: '',
    fechaUltimoPago: '',
    esPropietario: '',
    copropietario: ''
  };

  constructor() { }

  ngOnInit() {
  }

  // Abre el modal indicando qué formulario mostrar (tipo) y desde qué
  // tarjeta de servicio se solicitó (para el título/mensaje de WhatsApp)
  abrirFormulario(tipo: TipoFormulario, servicio: string) {
    this.tipoFormulario = tipo;
    this.servicioSeleccionado = servicio;
    this.isModalOpen = true;
  }

  cerrarFormulario() {
    this.isModalOpen = false;
    this.clearForm();
  }

  clearForm() {
    this.formData = {
      name: '', phone: '', email: '', message: '',
      direccion: '', escrituras: '', monto: '',
      ciudad: '', formaPago: '', presupuesto: '', tipoPropiedad: '',
      tipoAsesoria: '', ayuda: '',
      ciudadPropiedad: '', proceso: '', fechaUltimoPago: '', esPropietario: '', copropietario: ''
    };
  }

  validateForm(): boolean {
    if (!this.formData.name || this.formData.name.trim() === '') {
      console.log('Nombre requerido');
      return false;
    }
    if (!this.formData.phone || this.formData.phone.trim() === '') {
      console.log('Teléfono requerido');
      return false;
    }

    switch (this.tipoFormulario) {
      case 'vender':
        if (!this.formData.ciudadPropiedad || this.formData.ciudadPropiedad.trim() === '') {
          console.log('Ciudad en la que se ubica requerida');
          return false;
        }
        if (!this.formData.escrituras) {
          console.log('¿Cuenta con escrituras liberadas? requerido');
          return false;
        }
        break;

      case 'comprar':
        if (!this.formData.ciudad || this.formData.ciudad.trim() === '') {
          console.log('Ciudad requerida');
          return false;
        }
        if (!this.formData.formaPago) {
          console.log('Contado o crédito requerido');
          return false;
        }
        if (!this.formData.presupuesto || this.formData.presupuesto.trim() === '') {
          console.log('Presupuesto requerido');
          return false;
        }
        break;

      case 'asesoria':
        if (!this.formData.tipoAsesoria) {
          console.log('Tipo de asesoría requerido');
          return false;
        }
        if (!this.formData.ayuda || this.formData.ayuda.trim() === '') {
          console.log('Descripción de la ayuda requerida');
          return false;
        }
        break;

      case 'credito':
        if (!this.formData.ciudadPropiedad || this.formData.ciudadPropiedad.trim() === '') {
          console.log('Ciudad de la propiedad requerida');
          return false;
        }
        if (!this.formData.proceso) {
          console.log('Proceso que busca realizar requerido');
          return false;
        }
        if (!this.formData.fechaUltimoPago) {
          console.log('Fecha del último pago requerida');
          return false;
        }
        break;
    }

    return true;
  }

  buildWhatsAppMessage(): string {
    let message = `*Nuevo contacto de Triomphe - Servicio: ${this.servicioSeleccionado}*\n\n`;
    message += `*Nombre:* ${this.formData.name}\n`;
    message += `*Teléfono:* ${this.formData.phone}\n`;

    switch (this.tipoFormulario) {
      case 'vender':
        message += `*Ciudad en la que se ubica:* ${this.formData.ciudadPropiedad}\n`;
        if (this.formData.direccion) message += `*Dirección de la propiedad:* ${this.formData.direccion}\n`;
        message += `*¿Cuenta con escrituras liberadas?:* ${this.formData.escrituras}\n`;
        if (this.formData.monto) message += `*¿Cuánto busca obtener por la propiedad?:* ${this.formData.monto}\n`;
        break;

      case 'comprar':
        message += `*Ciudad donde busca propiedad:* ${this.formData.ciudad}\n`;
        message += `*Contado o crédito:* ${this.formData.formaPago}\n`;
        message += `*Presupuesto:* ${this.formData.presupuesto}\n`;
        if (this.formData.tipoPropiedad) message += `*Tipo de propiedad:* ${this.formData.tipoPropiedad}\n`;
        break;

      case 'asesoria':
        message += `*Tipo de asesoría:* ${this.formData.tipoAsesoria}\n`;
        message += `*¿En qué necesita ayuda?:* ${this.formData.ayuda}\n`;
        break;

      case 'credito':
        message += `*Ciudad donde se ubica la propiedad:* ${this.formData.ciudadPropiedad}\n`;
        message += `*Proceso que busca realizar:* ${this.formData.proceso}\n`;
        message += `*Fecha del último pago:* ${this.formData.fechaUltimoPago}\n`;
        if (this.formData.esPropietario) message += `*¿Es usted el propietario?:* ${this.formData.esPropietario}\n`;
        if (this.formData.copropietario) message += `*¿Existe otro copropietario?:* ${this.formData.copropietario}\n`;
        break;
    }

    if (this.formData.email) {
      message += `*Correo:* ${this.formData.email}\n`;
    }

    if (this.formData.message) {
      message += `\n*Mensaje:*\n${this.formData.message}\n`;
    }

    message += `\n---\nEnviado desde la página web de Triomphe`;

    return message;
  }

  sendWhatsAppMessage() {
    if (!this.validateForm()) {
      console.log('Por favor complete todos los campos requeridos');
      return;
    }

    const message = this.buildWhatsAppMessage();
    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = '521234567890'; // Reemplazar con número real

    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');

    this.cerrarFormulario();
  }
}
