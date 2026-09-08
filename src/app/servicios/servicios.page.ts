import { Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { ServicioBackendService } from '../servicio-backend.service';
import { limpiarPrecio } from '../utils/precio.util';
import { CIUDADES_DISPONIBLES, TIPOS_DISPONIBLES, cityLabel, typeLabel } from '../utils/propiedad-labels.util';
import { abrirWhatsApp } from '../utils/whatsapp.util';

// Cada una de las 4 tarjetas de servicio abre un formulario distinto (mismo
// modal, campos diferentes según "tipoFormulario"). Los campos obligatorios
// (marcados con * en el diseño) se validan en validateForm() según el tipo.
type TipoFormulario = 'vender' | 'comprar' | 'asesoria' | 'credito';

// A qué valor del ENUM "type" de la tabla leads corresponde cada formulario
// (mismos valores confirmados con el CRM que ya usa esa tabla).
const TIPO_LEAD_POR_FORMULARIO: Record<TipoFormulario, string> = {
  vender: 'vender_propiedad',
  comprar: 'comprar_propiedad',
  asesoria: 'asesoria_financiera',
  credito: 'otro', // resolución de crédito hipotecario no tiene un valor propio en el enum
};

@Component({
  selector: 'app-servicios',
  templateUrl: './servicios.page.html',
  styleUrls: ['./servicios.page.scss'],
})
export class ServiciosPage implements OnInit {

  // Mismas listas fijas que usan catálogo/administrar/agregar — así "Ciudad en
  // la que se ubica"/"Ciudad donde busca propiedad"/"Tipo de propiedad" quedan
  // como selects controlados y se pueden guardar en columnas ENUM reales de la
  // tabla "leads" (searchCity/desiredType) en vez de texto libre.
  ciudadesDisponibles = CIUDADES_DISPONIBLES;
  tiposDisponibles = TIPOS_DISPONIBLES;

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

  guardando: boolean = false;

  constructor(
    private servicioBackendService: ServicioBackendService,
    private toastController: ToastController,
  ) { }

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

  // Detalle específico del tipo de formulario — se usa tanto en el mensaje de
  // WhatsApp como en el campo "message" que se guarda en la base de datos.
  private buildDetalle(): string {
    switch (this.tipoFormulario) {
      case 'vender':
        return [
          `Ciudad en la que se ubica: ${cityLabel(this.formData.ciudadPropiedad)}`,
          this.formData.direccion && `Dirección de la propiedad: ${this.formData.direccion}`,
          `¿Cuenta con escrituras liberadas?: ${this.formData.escrituras}`,
          this.formData.monto && `¿Cuánto busca obtener por la propiedad?: ${this.formData.monto}`,
        ].filter(Boolean).join('\n');

      case 'comprar':
        return [
          `Ciudad donde busca propiedad: ${cityLabel(this.formData.ciudad)}`,
          `Contado o crédito: ${this.formData.formaPago}`,
          `Presupuesto: ${this.formData.presupuesto}`,
          this.formData.tipoPropiedad && `Tipo de propiedad: ${typeLabel(this.formData.tipoPropiedad)}`,
        ].filter(Boolean).join('\n');

      case 'asesoria':
        return [
          `Tipo de asesoría: ${this.formData.tipoAsesoria}`,
          `¿En qué necesita ayuda?: ${this.formData.ayuda}`,
        ].join('\n');

      case 'credito':
        return [
          `Ciudad donde se ubica la propiedad: ${cityLabel(this.formData.ciudadPropiedad)}`,
          `Proceso que busca realizar: ${this.formData.proceso}`,
          `Fecha del último pago: ${this.formData.fechaUltimoPago}`,
          this.formData.esPropietario && `¿Es usted el propietario?: ${this.formData.esPropietario}`,
          this.formData.copropietario && `¿Existe otro copropietario?: ${this.formData.copropietario}`,
        ].filter(Boolean).join('\n');
    }
  }

  // Arma el payload para la BD (tabla "leads", compartida con el CRM). Solo
  // se mandan columnas ENUM (paymentMethod/searchCity/desiredType/businessLine)
  // cuando el campo del formulario es un select controlado cuyos valores ya
  // coinciden con ese ENUM — el resto de los campos (texto libre, selects sin
  // columna equivalente) van solo en "message" en vez de arriesgarse a mandar
  // un valor inválido.
  private buildLeadPayload(): any {
    const payload: any = {
      name: this.formData.name,
      phone: this.formData.phone,
      email: this.formData.email,
      message: `${this.servicioSeleccionado}\n${this.buildDetalle()}${this.formData.message ? '\n\n' + this.formData.message : ''}`,
      type: TIPO_LEAD_POR_FORMULARIO[this.tipoFormulario],
    };

    if (this.tipoFormulario === 'vender') {
      payload.searchCity = this.formData.ciudadPropiedad;
      if (this.formData.monto) {
        const monto = Number(limpiarPrecio(this.formData.monto));
        if (monto > 0) payload.budgetAmount = monto;
      }
    }

    if (this.tipoFormulario === 'comprar') {
      payload.searchCity = this.formData.ciudad;
      payload.paymentMethod = this.formData.formaPago === 'Crédito' ? 'credito_hipotecario' : 'contado';
      // Intermediación en cesiones de derechos = remates bancarios (ver
      // descripción de esta tarjeta de servicio en servicios.page.html).
      payload.businessLine = 'remate';
      if (this.formData.tipoPropiedad) payload.desiredType = this.formData.tipoPropiedad;
      const presupuesto = Number(limpiarPrecio(this.formData.presupuesto));
      if (presupuesto > 0) payload.budgetAmount = presupuesto;
    }

    if (this.tipoFormulario === 'credito') {
      payload.searchCity = this.formData.ciudadPropiedad;
      // Resolución de crédito hipotecario (cancelación/traspaso/reestructura).
      payload.businessLine = 'credito';
    }

    return payload;
  }

  // Único botón del formulario: guarda el contacto en la BD (tabla "leads").
  // Ya no abre WhatsApp — solo se almacena para que el equipo lo contacte.
  enviarSolicitud() {
    if (!this.validateForm()) {
      console.log('Por favor complete todos los campos requeridos');
      return;
    }

    this.guardando = true;
    this.servicioBackendService.crearLead(this.buildLeadPayload()).subscribe(
      () => {
        this.guardando = false;
        this.presentToast('Solicitud enviada, en breve te contactaremos.', 'success');
        this.cerrarFormulario();
      },
      (error) => {
        this.guardando = false;
        console.error('Error al guardar el contacto en la base de datos:', error);
        this.presentToast('No se pudo enviar la solicitud. Intenta de nuevo.', 'danger');
      }
    );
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

  // Botón flotante de WhatsApp — contacto rápido, independiente de los 4
  // formularios de "Solicitar información" de arriba.
  contactarPorWhatsApp() {
    abrirWhatsApp('Hola, me gustaría obtener información sobre sus servicios.');
  }
}
