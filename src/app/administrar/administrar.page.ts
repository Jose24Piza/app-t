import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import { AuthService } from '../auth.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AlertController, ToastController } from '@ionic/angular';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-administrar',
  templateUrl: './administrar.page.html',
  styleUrls: ['./administrar.page.scss'],
})
export class AdministrarPage implements OnInit {

  imageSrc: string | null = null;
  fileToUpload: File | null = null;
  propiedad: any;
  bscador: string = '';
  propiedades: any[] = [];
  isLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private ServicioBackendService: ServicioBackendService,
    private http: HttpClient,
    private alertController: AlertController,
    private toastController: ToastController
  ) { }

  logout() {
    this.authService.logout();
    this.router.navigate(['/logis']);
  }

  // ✅ Header con el token para las llamadas que no pasan por ServicioBackendService
  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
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
    this.ServicioBackendService.obtenerPropiedades().subscribe(
      data => {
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
    if (this.bscador.trim() !== '') {
      const termino = this.bscador.toLowerCase().trim();
      this.propiedades = this.propiedades.filter(propiedad =>
        (propiedad.ciudad && propiedad.ciudad.toLowerCase().includes(termino)) ||
        (propiedad.estado && propiedad.estado.toLowerCase().includes(termino)) ||
        (propiedad.colonia && propiedad.colonia.toLowerCase().includes(termino)) ||
        (propiedad.clave && propiedad.clave.toLowerCase().includes(termino))
      );
    } else {
      this.obtenerPropiedades();
    }
  }

  // ✅ ELIMINAR PROPIEDAD - SIN RECARGAR PÁGINA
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

  private confirmarEliminarPropiedad(clave: string) {
    // Primero obtener la propiedad para saber qué imágenes eliminar
    this.ServicioBackendService.obtenerPropiedad(clave).subscribe(
      (propiedad) => {
        const filenames = [];
        if (propiedad.img) filenames.push(this.getFileName(propiedad.img));
        if (propiedad.img2) filenames.push(this.getFileName(propiedad.img2));
        if (propiedad.img3) filenames.push(this.getFileName(propiedad.img3));

        // Eliminar imágenes en paralelo
        const deletePromises = filenames.map(filename =>
          this.EliminarIMG(filename).catch(error => {
            console.warn(`Error deleting image ${filename}:`, error);
          })
        );

        // Eliminar propiedad después de eliminar imágenes
        Promise.all(deletePromises).finally(() => {
          // ✅ CORREGIDO: Usar subscribe y NO recargar la página
          this.ServicioBackendService.eliminarPropiedad(clave).subscribe(
            (response) => {
              console.log('Propiedad eliminada:', response);
              this.presentToast('Propiedad eliminada con éxito', 'success');
              // ✅ EN LUGAR DE window.location.reload()
              // ✅ Actualizar la lista SIN recargar la página
              this.obtenerPropiedades();
            },
            (error) => {
              console.error('Error al eliminar la propiedad:', error);
              this.presentToast('Error al eliminar la propiedad', 'danger');
            }
          );
        });
      },
      (error) => {
        console.error('Error al obtener la propiedad:', error);
        this.presentToast('Error al obtener la propiedad', 'danger');
      }
    );
  }

  getFileName(url: string): string {
    if (!url) return '';
    const parts = url.split('/');
    const filename = parts.pop();
    return filename || '';
  }

  // ✅ ELIMINAR IMAGEN
  EliminarIMG(filename: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.http.delete(`${environment.apiUrl}/upload/uploads/${filename}`, { headers: this.getAuthHeaders() })
        .subscribe({
          next: () => {
            console.log('Imagen eliminada:', filename);
            resolve();
          },
          error: (error) => {
            console.error('Error al eliminar imagen:', error);
            if (error.status === 404) {
              console.warn('La imagen ya no existe en el servidor');
              resolve(); // Resolver de todas formas
            } else {
              reject(error);
            }
          }
        });
    });
  }

  // Toast para mensajes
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