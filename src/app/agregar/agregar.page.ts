import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { ServicioBackendService } from '../servicio-backend.service';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-agregar',
  templateUrl: './agregar.page.html',
  styleUrls: ['./agregar.page.scss'],
})
export class AgregarPage implements OnInit, OnDestroy {

  @ViewChild('planosInput') planosInput!: ElementRef;

  // Planos elegidos en el formulario. La propiedad aún no existe, así que se guardan
  // aquí y se suben apenas se crea (necesitan su propertyId). Máx. 10, 5MB c/u.
  readonly MAX_PLANOS = 10;
  readonly MAX_MB = 5;
  planosPendientes: { file: File; preview: string }[] = [];

  // Datos de la nueva propiedad (esquema MySQL: title/price/city/type/category/
  // businessLine/status/squareMeters/terrainMeters/constructionMeters/bedrooms/
  // bathrooms/address/colonia/auctionDate/acquisitionStage/
  // isFeatured/internalNotes/code — ver server/models/mysql/Property.js)
  Npropiedad: any = {
    status: 'disponible',
    category: 'remate',
    businessLine: 'remate',
    acquisitionStage: 'sin_proceso',
    isFeatured: false,
    // "Mostrar al público" de cada sección en un registro nuevo
    showLocationInfo: false, // Dirección exacta
    showDetailsInfo: true,   // Detalles
    showAuctionInfo: true,   // Remate y estatus
    showLegalInfo: false,    // Datos catastrales y legales
  };

  constructor(
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private alertCtrl: AlertController,
    private toastController: ToastController,
  ) { }

  ngOnInit() {
  }

  ngOnDestroy() {
    this.liberarVistasPrevias();
  }

  // ============================================
  // PLANOS Y DISTRIBUCIÓN — se eligen aquí y se suben al guardar la propiedad
  // ============================================
  triggerPlanosInput() {
    this.planosInput?.nativeElement.click();
  }

  onPlanosSelected(event: any) {
    const archivos: File[] = Array.from(event.target.files || []);
    event.target.value = ''; // permite volver a elegir el mismo archivo
    for (const file of archivos) {
      if (this.planosPendientes.length >= this.MAX_PLANOS) {
        this.presentToast(`Máximo ${this.MAX_PLANOS} planos por propiedad`, 'warning');
        break;
      }
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        this.presentToast(`"${file.name}" no es JPG, PNG o WEBP`, 'warning');
        continue;
      }
      if (file.size > this.MAX_MB * 1024 * 1024) {
        this.presentToast(`"${file.name}" pesa más de ${this.MAX_MB}MB`, 'warning');
        continue;
      }
      this.planosPendientes.push({ file, preview: URL.createObjectURL(file) });
    }
  }

  quitarPlano(indice: number) {
    const [quitado] = this.planosPendientes.splice(indice, 1);
    if (quitado) URL.revokeObjectURL(quitado.preview);
  }

  private liberarVistasPrevias() {
    this.planosPendientes.forEach(p => URL.revokeObjectURL(p.preview));
    this.planosPendientes = [];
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

  agregarPropiedad() {
    if (!this.Npropiedad.title || this.Npropiedad.title.trim() === '') {
      this.presentToast('El título es obligatorio', 'warning');
      return;
    }
    if (!this.Npropiedad.city) {
      this.presentToast('Selecciona una ciudad', 'warning');
      return;
    }
    if (!this.Npropiedad.type) {
      this.presentToast('Selecciona el tipo de inmueble', 'warning');
      return;
    }

    this.servicioBackendService.agregarPropiedad(this.Npropiedad).subscribe(
      (response: any) => {
        console.log('Propiedad agregada:', response);
        // Las imágenes se suben con la propiedad ya creada (necesitan su propertyId),
        // así que se continúa directo en "editar", donde vive la galería completa.
        const irAEditar = () => this.router.navigate(['/editar', response.code]);

        if (this.planosPendientes.length === 0) {
          this.presentToast('Propiedad agregada — ahora agrega las fotos', 'success');
          irAEditar();
          return;
        }

        // Con planos elegidos: se suben ya con la propiedad creada. Si fallaran, la
        // propiedad ya quedó guardada y se pueden volver a subir desde "editar".
        this.servicioBackendService.subirPlanos(response.code, this.planosPendientes.map(p => p.file)).subscribe({
          next: () => {
            this.presentToast('Propiedad y planos guardados — ahora agrega las fotos', 'success');
            this.liberarVistasPrevias();
            irAEditar();
          },
          error: (error) => {
            console.error('Error al subir los planos:', error);
            const mensaje = error?.error?.mensaje || 'No se pudieron subir los planos';
            this.presentToast(`Propiedad guardada, pero ${mensaje.charAt(0).toLowerCase()}${mensaje.slice(1)} Vuelve a intentarlo aquí.`, 'warning');
            this.liberarVistasPrevias();
            irAEditar();
          }
        });
      },
      (error) => {
        console.error('Error al agregar la propiedad:', error);
        const mensaje = error?.error?.mensaje || 'Error al agregar la propiedad';
        this.presentToast(mensaje, 'danger');
      }
    );
  }
}
