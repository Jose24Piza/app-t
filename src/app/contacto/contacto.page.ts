import { Component } from '@angular/core';

@Component({
  selector: 'app-contacto',
  templateUrl: './contacto.page.html',
  styleUrls: ['./contacto.page.scss'],
})

export class ContactoPage {

  // Formulario básico único (antes había un ion-segment con 5 variantes;
  // se dejó solo esta, la más simple: nombre/teléfono/correo/mensaje).
  formData: any = {
    name: '',
    phone: '',
    email: '',
    message: ''
  };

  constructor() { }

  clearForm() {
    this.formData = {
      name: '',
      phone: '',
      email: '',
      message: ''
    };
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
    let message = `*Nuevo contacto de Triomphe*\n\n`;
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
}
