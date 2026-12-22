import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import { AuthService } from '../auth.service';
import { AlertController, ToastController } from '@ionic/angular';
import { formatearPrecio, limpiarPrecio } from '../utils/precio.util';
import {
  CIUDADES_DISPONIBLES, TIPOS_DISPONIBLES, CATEGORIAS_DISPONIBLES, ESTATUS_DISPONIBLES, statusLabel,
  RECAMARAS_DISPONIBLES, BANOS_DISPONIBLES,
  cityLabel, imagenPortada,
} from '../utils/propiedad-labels.util';

@Component({
  selector: 'app-administrar',
  templateUrl: './administrar.page.html',
  styleUrls: ['./administrar.page.scss'],
})
export class AdministrarPage implements OnInit {

  // Precios guardados como string y a veces con comas (ver utils/precio.util.ts);
  // se expone así para poder llamarlo desde el HTML como formatearPrecio(propiedad.price)
  formatearPrecio = formatearPrecio;
  cityLabel = cityLabel;
  imagenPortada = imagenPortada;
  ciudadesDisponibles = CIUDADES_DISPONIBLES;
  tiposDisponibles = TIPOS_DISPONIBLES;
  categoriasDisponibles = CATEGORIAS_DISPONIBLES;
  estatusDisponibles = ESTATUS_DISPONIBLES;
  statusLabel = statusLabel;
  recamarasDisponibles = RECAMARAS_DISPONIBLES;
  banosDisponibles = BANOS_DISPONIBLES;

  showFilters: boolean = false;
  puedeEditar: boolean = false; // según el rol (ver utils/roles.util.ts)

  bscador: string = '';
  // Filtros adicionales — se combinan con la búsqueda de texto en aplicarFiltros().
  // El estatus solo tiene efecto real si obtenerPropiedades() trae todas las
  // propiedades (staff logueado); un visitante público nunca llega a esta página.
  ciudadSeleccionada: string = '';
  tipoSeleccionado: string = '';
  categoriaSeleccionada: string = '';
  businessLineSeleccionada: string = 'remate'; // "Remates" es el default del segmento de arriba
  estatusSeleccionado: string = '';
  precioMin: number | null = null;
  precioMax: number | null = null;
  recamarasMin: number | null = null;
  banosMin: number | null = null;

  propiedadesTodas: any[] = []; // último resultado del backend, sin filtrar
  propiedades: any[] = [];
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private alertController: AlertController,
    private toastController: ToastController
  ) { }

  logout() {
    this.authService.logout();
    this.router.navigate(['/logis']);
  }

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/logis']);
      return;
    }
    this.obtenerPropiedades();
  }

  // En cada entrada (Ionic reutiliza la página y pudo cambiar el usuario)
  ionViewWillEnter() {
    this.puedeEditar = this.authService.canManageProperties();
  }

  Propiedad(clave: string) {
    this.router.navigate(['/editar', clave]);
  }

  Agregar() {
    this.router.navigateByUrl('/agregar');
  }

  // Usa la variante autenticada del servicio: con el token, el backend deja de
  // forzar status="disponible" y devuelve también apartadas/vendidas (ver
  // attachUserIfPresent en el backend y obtenerPropiedadesAdmin en el servicio).
  obtenerPropiedades() {
    this.isLoading = true;
    this.servicioBackendService.obtenerPropiedadesAdmin().subscribe(
      data => {
        this.propiedadesTodas = data;
        this.aplicarFiltros();
        console.log('Propiedades cargadas:', this.propiedades.length);
        this.isLoading = false;
      },
      error => {
        console.error('Error al obtener las propiedades:', error);
        this.presentToast('Error al cargar las propiedades', 'danger');
        this.isLoading = false;
      }
    );
  }

  toggleFiltros() {
    this.showFilters = !this.showFilters;
  }

  buscarPropiedades() {
    this.aplicarFiltros();
  }

  onFiltroChange() {
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    const termino = this.bscador.toLowerCase().trim();

    this.propiedades = this.propiedadesTodas.filter(propiedad => {
      if (this.ciudadSeleccionada && propiedad.city !== this.ciudadSeleccionada) return false;
      if (this.tipoSeleccionado && propiedad.type !== this.tipoSeleccionado) return false;
      if (this.categoriaSeleccionada && propiedad.category !== this.categoriaSeleccionada) return false;
      if (this.businessLineSeleccionada && propiedad.businessLine !== this.businessLineSeleccionada) return false;
      if (this.estatusSeleccionado && propiedad.status !== this.estatusSeleccionado) return false;

      const precio = Number(limpiarPrecio(propiedad.price));
      if (this.precioMin != null && (!isFinite(precio) || precio < this.precioMin)) return false;
      if (this.precioMax != null && (!isFinite(precio) || precio > this.precioMax)) return false;

      if (this.recamarasMin != null && Number(propiedad.bedrooms || 0) < this.recamarasMin) return false;
      if (this.banosMin != null && Number(propiedad.bathrooms || 0) < this.banosMin) return false;

      if (termino) {
        const coincide =
          (propiedad.title && propiedad.title.toLowerCase().includes(termino)) ||
          (propiedad.colonia && propiedad.colonia.toLowerCase().includes(termino)) ||
          (propiedad.code && propiedad.code.toLowerCase().includes(termino)) ||
          cityLabel(propiedad.city).toLowerCase().includes(termino);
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
    this.estatusSeleccionado = '';
    this.precioMin = null;
    this.precioMax = null;
    this.recamarasMin = null;
    this.banosMin = null;
    this.bscador = '';
    this.aplicarFiltros();
  }

  // Cambia la disponibilidad (estatus) de una propiedad desde la lista. Solo se
  // manda el estatus: el backend actualiza únicamente los campos que vienen.
  cambiarEstatus(propiedad: any, nuevo: string) {
    const anterior = propiedad.status;
    if (!nuevo || nuevo === anterior) return;
    propiedad.status = nuevo;
    this.servicioBackendService.actualizarPropiedad({ code: propiedad.code, status: nuevo }).subscribe(
      () => this.presentToast(`${propiedad.code}: ${statusLabel(nuevo)}`, 'success'),
      (error) => {
        console.error('Error al cambiar el estatus:', error);
        propiedad.status = anterior; // se regresa al valor anterior
        this.presentToast('No se pudo cambiar la disponibilidad', 'danger');
      }
    );
  }

  async eliminarPropiedad(clave: string) {
    const alert = await this.alertController.create({
      header: 'Confirmar eliminación',
      message: `¿Estás seguro de que deseas eliminar la propiedad <strong>${clave}</strong>?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: () => {
            this.confirmarEliminarPropiedad(clave);
          }
        }
      ]
    });
    await alert.present();
  }

  // El backend borra las imágenes de Cloudinary de la propiedad automáticamente
  // al eliminarla (ver propertyController.js -> eliminarPropiedad), así que ya no
  // hace falta borrarlas a mano desde aquí como antes.
  private confirmarEliminarPropiedad(clave: string) {
    this.servicioBackendService.eliminarPropiedad(clave).subscribe(
      (response) => {
        console.log('Propiedad eliminada:', response);
        this.presentToast('Propiedad eliminada con éxito', 'success');
        this.obtenerPropiedades();
      },
      (error) => {
        console.error('Error al eliminar la propiedad:', error);
        this.presentToast('Error al eliminar la propiedad', 'danger');
      }
    );
  }

  async presentToast(message: string, color: string = 'primary') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      color: color,
      position: 'bottom',
      buttons: [
        {
          text: 'Cerrar',
          role: 'cancel'
        }
      ]
    });
    toast.present();
  }
}
