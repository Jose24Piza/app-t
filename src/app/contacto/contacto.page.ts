import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-contacto',
  templateUrl: './contacto.page.html',
  styleUrls: ['./contacto.page.scss'],
})

export class ContactoPage {
  selectedSegment: string = 'traspaso';
  
  formData: any = {
    name: '',
    phone: '',
    email: '',
    message: '',
    direccion: '',
    tiempo: '',
    monto: '',
    years: '',
    escrituras: '',
    ciudad: '',
    presupuesto: '',
    tipoPropiedad: ''
  };

  constructor() { }

  onSegmentChange(event: any) {
    this.selectedSegment = event.detail.value;
    // Limpiar formulario al cambiar de segmento
    this.clearForm();
  }

  clearForm() {
    this.formData = {
      name: '',
      phone: '',
      email: '',
      message: '',
      direccion: '',
      tiempo: '',
      monto: '',
      years: '',
      escrituras: '',
      ciudad: '',
      presupuesto: '',
      tipoPropiedad: ''
    };
  }

  sendWhatsAppMessage() {
    // Validar campos requeridos según el segmento seleccionado
    if (!this.validateForm()) {
      console.log('Por favor complete todos los campos requeridos');
      return;
    }

    // Construir mensaje para WhatsApp
    let message = this.buildWhatsAppMessage();
    
    // Codificar mensaje para URL
    let encodedMessage = encodeURIComponent(message);
    
    // Número de WhatsApp (puedes cambiarlo por el número de la empresa)
    let phoneNumber = '521234567890'; // Reemplazar con número real
    
    // Abrir WhatsApp
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
  }

  validateForm(): boolean {
    // Validaciones básicas según el segmento
    if (!this.formData.name || this.formData.name.trim() === '') {
      console.log('Nombre requerido');
      return false;
    }
    
    if (!this.formData.phone || this.formData.phone.trim() === '') {
      console.log('Teléfono requerido');
      return false;
    }

    // Validaciones específicas por segmento
    switch (this.selectedSegment) {
      case 'traspaso':
        if (!this.formData.direccion || this.formData.direccion.trim() === '') {
          console.log('Dirección requerida');
          return false;
        }
        if (!this.formData.tiempo || this.formData.tiempo.trim() === '') {
          console.log('Tiempo de deuda requerido');
          return false;
        }
        if (!this.formData.monto || this.formData.monto.trim() === '') {
          console.log('Monto de deuda requerido');
          return false;
        }
        if (!this.formData.years || this.formData.years.trim() === '') {
          console.log('Año de adquisición requerido');
          return false;
        }
        break;
      
      case 'no-pago':
        // Solo validaciones básicas
        break;
      
      case 'regulacion':
        if (!this.formData.direccion || this.formData.direccion.trim() === '') {
          console.log('Dirección requerida');
          return false;
        }
        if (!this.formData.tiempo || this.formData.tiempo.trim() === '') {
          console.log('Tiempo habitando requerido');
          return false;
        }
        break;
      
      case 'vender':
        if (!this.formData.direccion || this.formData.direccion.trim() === '') {
          console.log('Dirección requerida');
          return false;
        }
        if (!this.formData.escrituras || this.formData.escrituras.trim() === '') {
          console.log('Estado de escrituras requerido');
          return false;
        }
        if (!this.formData.monto || this.formData.monto.trim() === '') {
          console.log('Monto esperado requerido');
          return false;
        }
        break;
      
      case 'comprar':
        if (!this.formData.ciudad || this.formData.ciudad.trim() === '') {
          console.log('Ciudad requerida');
          return false;
        }
        if (!this.formData.presupuesto || this.formData.presupuesto.trim() === '') {
          console.log('Presupuesto requerido');
          return false;
        }
        if (!this.formData.tipoPropiedad || this.formData.tipoPropiedad.trim() === '') {
          console.log('Tipo de propiedad requerido');
          return false;
        }
        break;
    }
    
    return true;
  }

  buildWhatsAppMessage(): string {
    let message = `*Nuevo contacto de Triomphe - ${this.getSegmentTitle()}*\n\n`;
    message += `*Nombre:* ${this.formData.name}\n`;
    message += `*Teléfono:* ${this.formData.phone}\n`;
    
    if (this.formData.email) {
      message += `*Correo:* ${this.formData.email}\n`;
    }
    
    switch (this.selectedSegment) {
      case 'traspaso':
        message += `*Dirección:* ${this.formData.direccion}\n`;
        message += `*Tiempo de deuda:* ${this.formData.tiempo}\n`;
        message += `*Monto de deuda:* ${this.formData.monto}\n`;
        message += `*Año de adquisición:* ${this.formData.years}\n`;
        break;
      
      case 'regulacion':
        message += `*Dirección:* ${this.formData.direccion}\n`;
        message += `*Tiempo habitando:* ${this.formData.tiempo}\n`;
        break;
      
      case 'vender':
        message += `*Dirección:* ${this.formData.direccion}\n`;
        message += `*Escrituras:* ${this.formData.escrituras}\n`;
        message += `*Precio esperado:* ${this.formData.monto}\n`;
        break;
      
      case 'comprar':
        message += `*Ciudad:* ${this.formData.ciudad}\n`;
        message += `*Presupuesto:* ${this.formData.presupuesto}\n`;
        message += `*Tipo de propiedad:* ${this.formData.tipoPropiedad}\n`;
        break;
    }
    
    if (this.formData.message) {
      message += `\n*Mensaje:*\n${this.formData.message}\n`;
    }
    
    message += `\n---\nEnviado desde la página web de Triomphe`;
    
    return message;
  }

  getSegmentTitle(): string {
    switch (this.selectedSegment) {
      case 'traspaso': return 'Traspaso de propiedad';
      case 'no-pago': return 'Ya no puedo pagar';
      case 'regulacion': return 'Regularización';
      case 'vender': return 'Vender propiedad';
      case 'comprar': return 'Comprar propiedad';
      default: return 'Consulta general';
    }
  }
}