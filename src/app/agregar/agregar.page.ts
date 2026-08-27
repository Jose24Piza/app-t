import { Component, OnInit } from '@angular/core';
import { ServicioBackendService } from '../servicio-backend.service';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-agregar',
  templateUrl: './agregar.page.html',
  styleUrls: ['./agregar.page.scss'],
})
export class AgregarPage implements OnInit {

  // Datos de la nueva propiedad (esquema MySQL: title/price/city/type/category/
  // businessLine/status/squareMeters/terrainMeters/constructionMeters/bedrooms/
  // bathrooms/address/colonia/fraccionamiento/auctionDate/acquisitionStage/
  // isFeatured/internalNotes/code — ver server/models/mysql/Property.js)
  Npropiedad: any = {
    status: 'disponible',
    category: 'remate',
    businessLine: 'remate',
    acquisitionStage: 'sin_proceso',
    isFeatured: false,
  };

  constructor(
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private alertCtrl: AlertController,
    private toastController: ToastController,
  ) { }

  ngOnInit() {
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
        this.presentToast('Propiedad agregada — ahora agrega las fotos', 'success');
        // Las imágenes se suben con la propiedad ya creada (necesitan su propertyId),
        // así que se continúa directo en "editar", donde vive la galería completa.
        this.router.navigate(['/editar', response.code]);
      },
      (error) => {
        console.error('Error al agregar la propiedad:', error);
        const mensaje = error?.error?.mensaje || 'Error al agregar la propiedad';
        this.presentToast(mensaje, 'danger');
      }
    );
  }
}
