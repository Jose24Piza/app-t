import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import { formatearPrecio } from '../utils/precio.util';
import { CIUDADES_DISPONIBLES, cityLabel, typeLabel, categoryLabel, imagenPortada } from '../utils/propiedad-labels.util';

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
})
export class CatalogoPage implements OnInit {

  formatearPrecio = formatearPrecio;
  cityLabel = cityLabel;
  typeLabel = typeLabel;
  categoryLabel = categoryLabel;
  imagenPortada = imagenPortada;
  ciudadesDisponibles = CIUDADES_DISPONIBLES;

  showSelects: boolean = false;

  propiedadesTodas: any[] = []; // último resultado del backend, sin filtrar por búsqueda local
  propiedades: any[] = [];      // lo que se muestra (propiedadesTodas + búsqueda por texto)

  // Filtros — ya no hay catálogo dinámico de estados/ciudades (ver Property.city,
  // un ENUM fijo); "ciudad" reemplaza a los antiguos filtros de estado+ciudad+colonia.
  ciudadSeleccionada: string = '';
  tipoSeleccionado: string = '';
  busqueda: string = '';

  // ===== Modal "Contactar" (mismo formato que el formulario de Contacto) =====
  isModalOpen: boolean = false;
  propiedadSeleccionada: any = null;

  formData: any = {
    clave: '',   // se autocompleta con propiedad.code al abrir el formulario
    name: '',
    phone: '',
    email: '',
    message: ''
  };

  constructor(
    private router: Router,
    private servicioBackendService: ServicioBackendService,
  ) { }

  ngOnInit() {
    this.obtenerPropiedades();
  }

  toggleSelectOptions() {
    this.showSelects = !this.showSelects;
  }

  Propiedad(clave: string) {
    this.router.navigate(['/propiedad', clave]);
  }

  // Abre el modal de contacto para una propiedad específica y autocompleta
  // el campo "clave" con propiedad.code
  abrirFormularioContacto(propiedad: any) {
    this.propiedadSeleccionada = propiedad;
    this.formData.clave = propiedad?.code || '';
    this.isModalOpen = true;
  }

  cerrarFormulario() {
    this.isModalOpen = false;
    this.propiedadSeleccionada = null;
    this.clearForm();
  }

  clearForm() {
    this.formData = {
      clave: '',
      name: '',
      phone: '',
      email: '',
      message: ''
    };
  }

  validateForm(): boolean {
    if (!this.formData.name || this.formData.name.trim() === '') return false;
    if (!this.formData.phone || this.formData.phone.trim() === '') return false;
    return true;
  }

  buildWhatsAppMessage(): string {
    let message = `*Nuevo contacto de Triomphe - Catálogo*\n\n`;
    message += `*Clave de la propiedad:* ${this.formData.clave}\n`;

    if (this.propiedadSeleccionada) {
      message += `*Ubicación:* ${this.propiedadSeleccionada.colonia}, ${cityLabel(this.propiedadSeleccionada.city)}\n`;
    }

    message += `*Nombre:* ${this.formData.name}\n`;
    message += `*Teléfono:* ${this.formData.phone}\n`;

    if (this.formData.email) {
      message += `*Correo:* ${this.formData.email}\n`;
    }

    if (this.formData.message) {
      message += `\n*Mensaje:*\n${this.formData.message}\n`;
    }

    message += `\n---\nEnviado desde el catálogo de la página web de Triomphe`;

    return message;
  }

  sendWhatsAppMessage() {
    if (!this.validateForm()) return;

    const message = this.buildWhatsAppMessage();
    const encodedMessage = encodeURIComponent(message);
    const phoneNumber = '521234567890'; // Reemplazar con número real

    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');

    this.cerrarFormulario();
  }

  obtenerPropiedades() {
    this.servicioBackendService.obtenerPropiedades().subscribe(
      data => {
        this.propiedadesTodas = data;
        this.aplicarFiltros();
      },
      error => {
        console.error('Error al obtener las propiedades:', error);
      }
    );
  }

  // Los filtros de ciudad/tipo se aplican server-side (recargan la lista);
  // la búsqueda por texto se aplica local sobre lo que ya llegó.
  onFiltroChange() {
    this.obtenerPropiedadesFiltradas();
  }

  obtenerPropiedadesFiltradas() {
    const params: any = {};
    if (this.ciudadSeleccionada) params.city = this.ciudadSeleccionada;
    if (this.tipoSeleccionado) params.type = this.tipoSeleccionado;

    this.servicioBackendService.obtenerPropiedades(params).subscribe(
      data => {
        this.propiedadesTodas = data;
        this.aplicarFiltros();
      },
      error => {
        console.error('Error al obtener las propiedades:', error);
      }
    );
  }

  aplicarFiltros() {
    const termino = this.busqueda.trim().toLowerCase();
    if (!termino) {
      this.propiedades = this.propiedadesTodas;
      return;
    }
    this.propiedades = this.propiedadesTodas.filter(p =>
      (p.title && p.title.toLowerCase().includes(termino)) ||
      (p.colonia && p.colonia.toLowerCase().includes(termino)) ||
      (p.code && p.code.toLowerCase().includes(termino))
    );
  }

  generarWhatsAppUrl(clave: string): string {
    const baseUrl = 'https://wa.me/+526565792750';
    const mensaje = `Me interesa la propiedad con Clave: ${clave}`;
    const mensajeCodificado = encodeURIComponent(mensaje);
    return `${baseUrl}?text=${mensajeCodificado}`;
  }

  contactar(propiedad: any) {
    const whatsappUrl = this.generarWhatsAppUrl(propiedad.code);
    window.open(whatsappUrl, '_blank');
  }
}
