import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-servicios',
  templateUrl: './servicios.page.html',
  styleUrls: ['./servicios.page.scss'],
})
export class ServiciosPage implements OnInit {

  // ===== Modal de "solicitar información" (mismo formato que el formulario de Contacto) =====
  isModalOpen: boolean = false;
  servicioSeleccionado: string = '';

  formData: any = {
    name: '',
    phone: '',
    email: '',
    message: ''
  };

  constructor() { }

  ngOnInit() {
  }

  // Abre el modal indicando desde qué tarjeta de servicio se solicitó
  abrirFormulario(servicio: string) {
    this.servicioSeleccionado = servicio;
    this.isModalOpen = true;
  }

  cerrarFormulario() {
    this.isModalOpen = false;
    this.clearForm();
  }

  clearForm() {
    this.formData = {
      name: '',
      phone: '',
      email: '',
      message: ''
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
    return true;
  }

  buildWhatsAppMessage(): string {
    let message = `*Nuevo contacto de Triomphe - Servicio: ${this.servicioSeleccionado}*\n\n`;
    message += `*Nombre:* ${this.formData.name}\n`;
    message += `*Teléfono:* ${this.formData.phone}\n`;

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
