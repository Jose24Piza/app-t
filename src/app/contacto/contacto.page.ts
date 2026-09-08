import { Component } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { ServicioBackendService } from '../servicio-backend.service';
import { CIUDADES_DISPONIBLES, TIPOS_DISPONIBLES } from '../utils/propiedad-labels.util';
import { abrirWhatsApp } from '../utils/whatsapp.util';

// Valores del ENUM "type" de la tabla leads (confirmados con el otro
// proyecto/CRM que ya usa esta misma base de datos), con su texto amigable.
const TIPOS_CONSULTA = [
  { value: 'contacto', label: 'Contacto general' },
  { value: 'informacion', label: 'Solicitar información de una propiedad' },
  { value: 'comprar_propiedad', label: 'Quiero comprar una propiedad' },
  { value: 'vender_propiedad', label: 'Quiero vender mi propiedad' },
  { value: 'rentar_propiedad', label: 'Quiero rentar una propiedad' },
  { value: 'invertir_remates', label: 'Invertir en remates bancarios' },
  { value: 'propiedades_similares', label: 'Ver propiedades similares' },
  { value: 'asesoria_financiera', label: 'Asesoría financiera' },
  { value: 'cita', label: 'Agendar una cita' },
  { value: 'otro', label: 'Otro' },
];

// Con estos tipos de consulta tiene sentido preguntar tipo de propiedad,
// ciudad, forma de pago y presupuesto — con el resto (contacto general,
// asesoría, cita, otro) no aplica, así que esos campos quedan ocultos.
const TIPOS_CON_CAMPOS_PROPIEDAD = [
  'informacion', 'comprar_propiedad', 'vender_propiedad', 'rentar_propiedad',
  'invertir_remates', 'propiedades_similares',
];

@Component({
  selector: 'app-contacto',
  templateUrl: './contacto.page.html',
  styleUrls: ['./contacto.page.scss'],
})

export class ContactoPage {

  tiposConsulta = TIPOS_CONSULTA;
  ciudadesDisponibles = CIUDADES_DISPONIBLES;
  tiposDisponibles = TIPOS_DISPONIBLES;

  // Se está guardando el lead en la base de datos (se deshabilita el botón
  // mientras tanto, para no mandar el mismo contacto dos veces).
  guardando: boolean = false;

  formData: any = {
    name: '',
    phone: '',
    email: '',
    message: '',
    type: '',
    desiredType: '',
    searchCity: '',
    paymentMethod: '',
    budgetAmount: null,
  };

  constructor(
    private servicioBackendService: ServicioBackendService,
    private toastController: ToastController,
  ) { }

  // Los campos de propiedad (tipo, ciudad, forma de pago, presupuesto) solo
  // se muestran cuando el tipo de consulta elegido tiene sentido con ellos.
  get mostrarCamposPropiedad(): boolean {
    return TIPOS_CON_CAMPOS_PROPIEDAD.includes(this.formData.type);
  }

  clearForm() {
    this.formData = {
      name: '',
      phone: '',
      email: '',
      message: '',
      type: '',
      desiredType: '',
      searchCity: '',
      paymentMethod: '',
      budgetAmount: null,
    };
  }

  // Guarda el contacto en la base de datos (tabla "leads", compartida con el
  // CRM). Ya no abre WhatsApp — para eso está el botón flotante de la página
  // (ver contactarPorWhatsApp()).
  enviarFormulario() {
    if (!this.validateForm()) {
      console.log('Por favor complete todos los campos requeridos');
      return;
    }

    this.guardando = true;
    this.servicioBackendService.crearLead(this.formData).subscribe(
      () => {
        this.guardando = false;
        this.presentToast('Mensaje enviado, en breve te contactaremos.', 'success');
        this.clearForm();
      },
      (error) => {
        this.guardando = false;
        console.error('Error al guardar el contacto en la base de datos:', error);
        this.presentToast('No se pudo enviar el mensaje. Intenta de nuevo.', 'danger');
      }
    );
  }

  // Botón flotante de WhatsApp — contacto rápido independiente del formulario.
  contactarPorWhatsApp() {
    abrirWhatsApp('Hola, me gustaría obtener más información.');
  }

  async presentToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
      buttons: [{ text: 'Cerrar', role: 'cancel' }],
    });
    toast.present();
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

    if (this.mostrarCamposPropiedad) {
      if (!this.formData.paymentMethod) {
        console.log('Forma de pago requerida');
        return false;
      }
      if (!this.formData.budgetAmount) {
        console.log('Presupuesto requerido');
        return false;
      }
    }

    return true;
  }

}
