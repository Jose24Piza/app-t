import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-editar',
  templateUrl: './editar.page.html',
  styleUrls: ['./editar.page.scss'],
})
export class EditarPage implements OnInit {

  @ViewChild('filesInput') filesInput!: ElementRef;
  @ViewChild('planosInput') planosInput!: ElementRef;

  // Datos de la propiedad (esquema MySQL — ver server/models/mysql/Property.js).
  // propiedad.images trae el arreglo de la tabla "images" (id/url/order/isCover).
  propiedad: any = {};
  clave: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private alertCtrl: AlertController,
    private toastController: ToastController,
  ) { }

  ngOnInit() {
    const clave = this.route.snapshot.paramMap.get('clave');
    if (clave) {
      this.clave = clave;
      this.obtenerPropiedad(clave);
    }
  }

  obtenerPropiedad(clave: string) {
    this.servicioBackendService.obtenerPropiedadAdmin(clave).subscribe(
      data => {
        this.propiedad = data;
        console.log('Propiedad cargada:', this.propiedad);
      },
      error => {
        console.error('Error al obtener la propiedad:', error);
        this.presentToast('Error al cargar la propiedad', 'danger');
      }
    );
  }

  async Actualizar() {
    if (!this.propiedad.title || !this.propiedad.city || !this.propiedad.type) {
      this.presentToast('Completa título, ciudad y tipo antes de guardar', 'warning');
      return;
    }

    const loading = await this.alertCtrl.create({
      header: 'Actualizando',
      message: 'Guardando cambios...',
      buttons: []
    });
    await loading.present();

    this.servicioBackendService.actualizarPropiedad(this.propiedad).subscribe(
      async (response) => {
        await loading.dismiss();
        console.log('Propiedad actualizada:', response);
        this.presentToast('Propiedad actualizada con éxito!', 'success');
        this.router.navigateByUrl("/administrar", { replaceUrl: true });
      },
      async (error) => {
        await loading.dismiss();
        console.error('Error al actualizar la propiedad:', error);
        const mensaje = error?.error?.message || 'Error al actualizar la propiedad. Inténtalo nuevamente.';
        this.presentToast(mensaje, 'danger');
      }
    );
  }

  // ============================================
  // GALERÍA DE FOTOS (tabla "images", Cloudinary) — se sube/borra al instante,
  // sin necesidad de guardar el formulario.
  // ============================================
  triggerFileInput() {
    this.filesInput?.nativeElement.click();
  }

  onFilesSelected(event: any) {
    const files: File[] = Array.from(event.target.files || []);
    if (files.length === 0) return;

    this.servicioBackendService.subirImagenes(this.clave, files).subscribe({
      next: (response: any) => {
        this.presentToast(response.mensaje || 'Fotos subidas correctamente', 'success');
        this.obtenerPropiedad(this.clave); // refresca la galería con las nuevas imágenes
        event.target.value = ''; // permite volver a elegir el mismo archivo si hace falta
      },
      error: (error) => {
        console.error('Error al subir imágenes:', error);
        const mensaje = error?.error?.mensaje || 'Error al subir las fotos';
        this.presentToast(mensaje, 'danger');
      }
    });
  }

  eliminarImagen(imageId: number) {
    if (!confirm('¿Quieres eliminar esta foto?')) return;

    this.servicioBackendService.eliminarImagen(this.clave, imageId).subscribe({
      next: () => {
        this.presentToast('Foto eliminada', 'success');
        this.propiedad.images = this.propiedad.images.filter((img: any) => img.id !== imageId);
      },
      error: (error) => {
        console.error('Error al eliminar la foto:', error);
        this.presentToast('Error al eliminar la foto', 'danger');
      }
    });
  }

  marcarPortada(imageId: number) {
    this.servicioBackendService.marcarImagenPortada(this.clave, imageId).subscribe({
      next: () => {
        this.propiedad.images.forEach((img: any) => img.isCover = (img.id === imageId));
        this.presentToast('Portada actualizada', 'success');
      },
      error: (error) => {
        console.error('Error al marcar portada:', error);
        this.presentToast('Error al marcar la portada', 'danger');
      }
    });
  }

  // ============================================
  // PLANOS Y DISTRIBUCIÓN (tabla "property_plans", Cloudinary) — igual que las
  // fotos: se suben/borran al instante. propiedad.plans trae la lista guardada.
  // ============================================
  triggerPlanosInput() {
    this.planosInput?.nativeElement.click();
  }

  onPlanosSelected(event: any) {
    const files: File[] = Array.from(event.target.files || []);
    if (files.length === 0) return;

    this.servicioBackendService.subirPlanos(this.clave, files).subscribe({
      next: (response: any) => {
        this.presentToast(response.mensaje || 'Planos subidos correctamente', 'success');
        this.obtenerPropiedad(this.clave); // refresca la lista con los nuevos planos
        event.target.value = '';
      },
      error: (error) => {
        console.error('Error al subir planos:', error);
        const mensaje = error?.error?.mensaje || 'Error al subir los planos';
        this.presentToast(mensaje, 'danger');
        event.target.value = '';
      }
    });
  }

  eliminarPlano(planId: number) {
    if (!confirm('¿Quieres eliminar este plano?')) return;

    this.servicioBackendService.eliminarPlano(this.clave, planId).subscribe({
      next: () => {
        this.presentToast('Plano eliminado', 'success');
        this.propiedad.plans = (this.propiedad.plans || []).filter((p: any) => p.id !== planId);
      },
      error: (error) => {
        console.error('Error al eliminar el plano:', error);
        this.presentToast('Error al eliminar el plano', 'danger');
      }
    });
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
