import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ServicioBackendService } from '../servicio-backend.service';
import { formatearPrecio, limpiarPrecio, tienePrecio } from '../utils/precio.util';
import {
  CIUDADES_DISPONIBLES, TIPOS_DISPONIBLES, CATEGORIAS_DISPONIBLES,
  RECAMARAS_DISPONIBLES, BANOS_DISPONIBLES,
  cityLabel, typeLabel, categoryLabel, imagenPortada,
} from '../utils/propiedad-labels.util';

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
})
export class CatalogoPage implements OnInit {

  formatearPrecio = formatearPrecio;
  tienePrecio = tienePrecio;
  cityLabel = cityLabel;
  typeLabel = typeLabel;
  categoryLabel = categoryLabel;
  imagenPortada = imagenPortada;
  ciudadesDisponibles = CIUDADES_DISPONIBLES;
  tiposDisponibles = TIPOS_DISPONIBLES;
  categoriasDisponibles = CATEGORIAS_DISPONIBLES;
  recamarasDisponibles = RECAMARAS_DISPONIBLES;
  banosDisponibles = BANOS_DISPONIBLES;

  showSelects: boolean = false;

  propiedadesTodas: any[] = []; // resultado completo del backend, sin filtrar
  propiedades: any[] = [];      // lo que se muestra, tras aplicar todos los filtros

  // Filtros — ya no hay catálogo dinámico de estados/ciudades (ver Property.city,
  // un ENUM fijo); "ciudad" reemplaza a los antiguos filtros de estado+ciudad+colonia.
  // Todos se aplican en cliente sobre propiedadesTodas (aplicarFiltros), igual que
  // la búsqueda por texto — así un solo método combina todos los criterios.
  ciudadSeleccionada: string = '';
  tipoSeleccionado: string = '';
  categoriaSeleccionada: string = '';
  businessLineSeleccionada: string = 'remate'; // "Remates" es el default del segmento de arriba
  precioMin: number | null = null;
  precioMax: number | null = null;
  recamarasMin: number | null = null;
  banosMin: number | null = null;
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

  guardando: boolean = false;

  constructor(
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private toastController: ToastController,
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

  // Botón "Enviar mensaje": guarda el contacto en la BD (tabla "leads",
  // compartida con el CRM).
  enviarMensaje() {
    if (!this.validateForm()) return;

    const detalle = this.propiedadSeleccionada
      ? `Propiedad ${this.formData.clave} — ${this.propiedadSeleccionada.colonia || ''}, ${cityLabel(this.propiedadSeleccionada.city)}.\n${this.formData.message || ''}`
      : this.formData.message;

    this.guardando = true;
    this.servicioBackendService.crearLead({
      name: this.formData.name,
      phone: this.formData.phone,
      email: this.formData.email,
      message: detalle,
      type: 'informacion',
    }).subscribe(
      () => {
        this.guardando = false;
        this.presentToast('Mensaje enviado, en breve te contactaremos.', 'success');
        this.cerrarFormulario();
      },
      (error) => {
        this.guardando = false;
        console.error('Error al guardar el contacto en la base de datos:', error);
        this.presentToast('No se pudo enviar el mensaje. Intenta de nuevo.', 'danger');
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

  // Todos los filtros (ciudad, tipo, categoría, precio, recámaras, baños, texto)
  // se combinan aquí en un solo paso sobre propiedadesTodas, ya cargada una vez.
  onFiltroChange() {
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    const termino = this.busqueda.trim().toLowerCase();

    this.propiedades = this.propiedadesTodas.filter(p => {
      if (this.ciudadSeleccionada && p.city !== this.ciudadSeleccionada) return false;
      if (this.tipoSeleccionado && p.type !== this.tipoSeleccionado) return false;
      if (this.categoriaSeleccionada && p.category !== this.categoriaSeleccionada) return false;
      if (this.businessLineSeleccionada && p.businessLine !== this.businessLineSeleccionada) return false;

      const precio = Number(limpiarPrecio(p.price));
      if (this.precioMin != null && (!isFinite(precio) || precio < this.precioMin)) return false;
      if (this.precioMax != null && (!isFinite(precio) || precio > this.precioMax)) return false;

      if (this.recamarasMin != null && Number(p.bedrooms || 0) < this.recamarasMin) return false;
      if (this.banosMin != null && Number(p.bathrooms || 0) < this.banosMin) return false;

      if (termino) {
        const coincide =
          (p.title && p.title.toLowerCase().includes(termino)) ||
          (p.colonia && p.colonia.toLowerCase().includes(termino)) ||
          (p.code && p.code.toLowerCase().includes(termino));
        if (!coincide) return false;
      }

      return true;
    });
  }

  limpiarFiltros() {
    this.ciudadSeleccionada = '';
    this.tipoSeleccionado = '';
    this.categoriaSeleccionada = '';
    this.businessLineSeleccionada = '';
    this.precioMin = null;
    this.precioMax = null;
    this.recamarasMin = null;
    this.banosMin = null;
    this.busqueda = '';
    this.aplicarFiltros();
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
