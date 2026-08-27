import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import { AuthService } from '../auth.service';
import { AlertController, ToastController } from '@ionic/angular';
import { formatearPrecio } from '../utils/precio.util';
import { cityLabel, imagenPortada } from '../utils/propiedad-labels.util';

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

  bscador: string = '';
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

  Propiedad(clave: string) {
    this.router.navigate(['/editar', clave]);
  }

  Agregar() {
    this.router.navigateByUrl('/agregar');
  }

  obtenerPropiedades() {
    this.isLoading = true;
    this.servicioBackendService.obtenerPropiedades().subscribe(
      data => {
        this.propiedadesTodas = data;
        this.propiedades = data;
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

  buscarPropiedades() {
    const termino = this.bscador.toLowerCase().trim();
    if (termino === '') {
      this.propiedades = this.propiedadesTodas;
      return;
    }
    this.propiedades = this.propiedadesTodas.filter(propiedad =>
      (propiedad.title && propiedad.title.toLowerCase().includes(termino)) ||
      (propiedad.colonia && propiedad.colonia.toLowerCase().includes(termino)) ||
      (propiedad.code && propiedad.code.toLowerCase().includes(termino)) ||
      cityLabel(propiedad.city).toLowerCase().includes(termino)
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
