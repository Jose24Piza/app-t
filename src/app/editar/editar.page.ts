import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import { AlertController, ToastController } from '@ionic/angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-editar',
  templateUrl: './editar.page.html',
  styleUrls: ['./editar.page.scss'],
})
export class EditarPage implements OnInit {

  // Referencias a los inputs file
  @ViewChild('file1') file1!: ElementRef;
  @ViewChild('file2') file2!: ElementRef;
  @ViewChild('file3') file3!: ElementRef;
  @ViewChild('content', { static: false }) content!: ElementRef;

  // Datos de la propiedad
  propiedad: any = {};

  // Listas y filtros
  estados: any[] = [];
  ciudades: any[] = [];
  estadoS: string = "";
  numero: string = "";

  // Variables para imágenes
  fileToUpload: File | null = null;
  fileToUpload2: File | null = null;
  fileToUpload3: File | null = null;
  
  imageSrc: string | ArrayBuffer | null = null;
  imageSrc2: string | ArrayBuffer | null = null;
  imageSrc3: string | ArrayBuffer | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private alertCtrl: AlertController,
    private toastController: ToastController,
    private http: HttpClient,
    private authService: AuthService
  ) { }

  // ✅ Header con el token para las llamadas que no pasan por ServicioBackendService
  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });
  }

  ngOnInit() {
    const clave = this.route.snapshot.paramMap.get('clave');
    if (clave) {
      this.obtenerPropiedad(clave);
    }
  }

  // ============================================
  // TRIGGER PARA INPUTS FILE
  // ============================================
  triggerFileInput(inputId: string) {
    if (inputId === 'file1' && this.file1) {
      this.file1.nativeElement.click();
    } else if (inputId === 'file2' && this.file2) {
      this.file2.nativeElement.click();
    } else if (inputId === 'file3' && this.file3) {
      this.file3.nativeElement.click();
    }
  }

  // ============================================
  // OBTENER PROPIEDAD
  // ============================================
  obtenerPropiedad(clave: string) {
    this.servicioBackendService.obtenerPropiedad(clave).subscribe(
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

  // ============================================
  // FORMATO DE NÚMEROS (PRECIOS)
  // ============================================
  formatoNumeroM(event: any) {
    let value = event.target.value;
    value = value.replace(/[^0-9.]/g, '');
    let [integerPart, decimalPart] = value.split('.');
    if (integerPart) {
      integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    value = decimalPart !== undefined ? `${integerPart}.${decimalPart}` : integerPart;
    this.propiedad.precioM = value;
  }

  formatoNumeroV(event: any) {
    let value = event.target.value;
    value = value.replace(/[^0-9.]/g, '');
    let [integerPart, decimalPart] = value.split('.');
    if (integerPart) {
      integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    value = decimalPart !== undefined ? `${integerPart}.${decimalPart}` : integerPart;
    this.propiedad.precioV = value;
  }

  // ============================================
  // ACTUALIZAR PROPIEDAD
  // ============================================
  async Actualizar() {
    // Validar campos requeridos
    if (!this.propiedad.clave || !this.propiedad.precioV) {
      this.presentToast('Por favor completa los campos requeridos (Clave y Precio de Venta)', 'warning');
      return;
    }

    // Mostrar loading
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
        this.presentToast('Error al actualizar la propiedad. Inténtalo nuevamente.', 'danger');
      }
    );
  }

  // ============================================
  // CARGAR IMÁGENES
  // ============================================
  CargarIMG(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileToUpload = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageSrc = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  CargarIMG2(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileToUpload2 = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageSrc2 = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  CargarIMG3(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileToUpload3 = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageSrc3 = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // ============================================
  // SUBIR IMÁGENES
  // ============================================
  SubirIMG1(): void {
    if (!this.fileToUpload) {
      this.presentToast('Selecciona una imagen primero', 'warning');
      return;
    }
    this.uploadImage(this.fileToUpload).then((imageUrl: string) => {
      this.propiedad.img = imageUrl;
      this.presentToast('Imagen subida correctamente', 'success');
      // Limpiar la vista previa después de subir
      this.imageSrc = null;
      this.fileToUpload = null;
    }).catch((error) => {
      console.error('Error al subir la imagen:', error);
      this.presentToast('Error al subir la imagen', 'danger');
    });
  }

  SubirIMG2(): void {
    if (!this.fileToUpload2) {
      this.presentToast('Selecciona una imagen primero', 'warning');
      return;
    }
    this.uploadImage(this.fileToUpload2).then((imageUrl: string) => {
      this.propiedad.img2 = imageUrl;
      this.presentToast('Imagen 2 subida correctamente', 'success');
      this.imageSrc2 = null;
      this.fileToUpload2 = null;
    }).catch((error) => {
      console.error('Error al subir la imagen 2:', error);
      this.presentToast('Error al subir la imagen 2', 'danger');
    });
  }

  SubirIMG3(): void {
    if (!this.fileToUpload3) {
      this.presentToast('Selecciona un plano primero', 'warning');
      return;
    }
    this.uploadImage(this.fileToUpload3).then((imageUrl: string) => {
      this.propiedad.img3 = imageUrl;
      this.presentToast('Plano subido correctamente', 'success');
      this.imageSrc3 = null;
      this.fileToUpload3 = null;
    }).catch((error) => {
      console.error('Error al subir el plano:', error);
      this.presentToast('Error al subir el plano', 'danger');
    });
  }

  // ============================================
  // FUNCIÓN GENÉRICA PARA SUBIR IMÁGENES
  // ============================================
  private uploadImage(file: File | null): Promise<string> {
    return new Promise((resolve, reject) => {
      if (file) {
        const formData = new FormData();
        formData.append('image', file, file.name);

        this.http.post<{ file: { path: string } }>(
          `${environment.apiUrl}/upload`,
          formData,
          { headers: this.getAuthHeaders() }
        ).subscribe({
          next: (response) => {
            console.log('Upload success', response);
            const imageUrl = `${environment.apiUrl}${response.file.path}`;
            resolve(imageUrl);
          },
          error: (error) => {
            console.error('Upload error', error);
            reject('Error uploading image.');
          }
        });
      } else {
        resolve('');
      }
    });
  }

  // ============================================
  // ELIMINAR IMÁGENES
  // ============================================
  getFileName(url: string): string {
    if (!url) return '';
    const parts = url.split('/');
    const filename = parts.pop();
    return filename || '';
  }

  EliminarIMG(filename: string, imageField: string): Promise<void> {
    return new Promise((resolve, reject) => {
      // ✅ CORREGIDO: Ruta completa con /uploads/
    this.http.delete(`${environment.apiUrl}/upload/uploads/${filename}`, { headers: this.getAuthHeaders() })

        .subscribe({
          next: async () => {
            console.log('Imagen eliminada del servidor correctamente.');
            this.propiedad[imageField] = null;
            
            try {
              await this.actualizarPropiedadEnBaseDeDatos();
              console.log('Propiedad actualizada en la base de datos.');
              this.presentToast('Imagen eliminada correctamente', 'success');
              resolve();
            } catch (error) {
              console.error('Error al actualizar la propiedad:', error);
              this.presentToast('Error al actualizar la propiedad', 'danger');
              reject(error);
            }
          },
          error: (error) => {
            console.error('Error al eliminar la imagen:', error);
            this.presentToast('Error al eliminar la imagen', 'danger');
            reject(error);
          }
        });
    });
  }

  actualizarPropiedadEnBaseDeDatos(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.servicioBackendService.actualizarPropiedad(this.propiedad).subscribe({
        next: (response) => {
          console.log('Propiedad actualizada:', response);
          resolve(response);
        },
        error: (error) => {
          console.error('Error al actualizar la propiedad:', error);
          reject(error);
        }
      });
    });
  }

  // ============================================
  // ELIMINAR IMÁGENES - MÉTODOS PÚBLICOS
  // ============================================
  eliminarImagen1() {
    if (!this.propiedad.img) {
      this.presentToast('No hay imagen para eliminar', 'warning');
      return;
    }
    const filename = this.getFileName(this.propiedad.img);
    if (filename) {
      this.EliminarIMG(filename, 'img');
    } else {
      this.presentToast('Error al obtener el nombre de la imagen', 'danger');
    }
  }

  eliminarImagen2() {
    if (!this.propiedad.img2) {
      this.presentToast('No hay imagen 2 para eliminar', 'warning');
      return;
    }
    const filename = this.getFileName(this.propiedad.img2);
    if (filename) {
      this.EliminarIMG(filename, 'img2');
    } else {
      this.presentToast('Error al obtener el nombre de la imagen 2', 'danger');
    }
  }

  eliminarImagen3() {
    if (!this.propiedad.img3) {
      this.presentToast('No hay plano para eliminar', 'warning');
      return;
    }
    const filename = this.getFileName(this.propiedad.img3);
    if (filename) {
      this.EliminarIMG(filename, 'img3');
    } else {
      this.presentToast('Error al obtener el nombre del plano', 'danger');
    }
  }

  // ============================================
  // TOAST
  // ============================================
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