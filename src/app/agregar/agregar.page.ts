import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ServicioBackendService } from '../servicio-backend.service';
import { ActivatedRoute, Router } from '@angular/router';
import { EstadoServ } from '../EstadoServ';
import { CiuServ } from '../CiuServ';
import { AlertController, ToastController } from '@ionic/angular';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-agregar',
  templateUrl: './agregar.page.html',
  styleUrls: ['./agregar.page.scss'],
})
export class AgregarPage implements OnInit {
  
  // ✅ Referencias a los inputs file
  @ViewChild('file1') file1!: ElementRef;
  @ViewChild('file2') file2!: ElementRef;
  @ViewChild('file3') file3!: ElementRef;

  Npropiedad: any = {}; // Datos de propiedad
  Nciudad: any = {}; // Datos de ciudad
  NEstado: any = {}; // Datos de estado

  estados: any[] = []; // Lista de estados
  ciudades: any[] = []; // Lista de ciudades 
  estadoS: string = ""; // Estado seleccionado
  numero: string = ""; // Formato para números

  selectedSegment = 'Propiedad'; // Segmento por defecto
  
  ///Fotos
  fileToUpload: File | null = null; //imagen1 a subir
  fileToUpload2: File | null = null; //imagen2 a subir
  fileToUpload3: File | null = null; //imagen3 a subir

  imageSrc: string | ArrayBuffer | null = null; // Variable para almacenar la vista previa de la imagen
  imageSrc2: string | ArrayBuffer | null = null; // Variable para almacenar la vista previa de la imagen
  imageSrc3: string | ArrayBuffer | null = null; // Variable para almacenar la vista previa de la imagen

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private EstadoServ: EstadoServ,
    private CiuServ: CiuServ,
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

  // ✅ MÉTODO PARA TRIGGER DE FILE INPUT
  triggerFileInput(inputId: string) {
    if (inputId === 'file1' && this.file1) {
      this.file1.nativeElement.click();
    } else if (inputId === 'file2' && this.file2) {
      this.file2.nativeElement.click();
    } else if (inputId === 'file3' && this.file3) {
      this.file3.nativeElement.click();
    }
  }

  //evento subir img
  CargarIMG(event: any){
    const file = event.target.files[0];
    if (file) {
      this.fileToUpload = file;

      // Crear una URL para la vista previa de la imagen
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageSrc = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Evento para cargar la segunda imagen
  CargarIMG2(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileToUpload2 = file;

      // Crear una URL para la vista previa de la imagen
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

      // Crear una URL para la vista previa de la imagen
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageSrc3 = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Subir la primera imagen
  SubirIMG1(): Promise<string> {
    return this.uploadImage(this.fileToUpload);
  }

  // Subir la segunda imagen
  SubirIMG2(): Promise<string> {
    return this.uploadImage(this.fileToUpload2);
  }

  // Subir la tercera imagen
  SubirIMG3(): Promise<string> {
    return this.uploadImage(this.fileToUpload3);
  }

  // Función genérica para subir imágenes
  private uploadImage(file: File | null): Promise<string> {
    return new Promise((resolve, reject) => {
      if (file) {
        const formData = new FormData();
        formData.append('image', file, file.name);
    
        this.http.post<{ file: { path: string } }>(`${environment.apiUrl}/upload`, formData, { headers: this.getAuthHeaders() })
        .subscribe(response => {
            console.log('Upload success', response);
            const imageUrl = response.file.path;
            resolve(imageUrl);
          }, error => {
            console.error('Upload error', error);
            reject('Error uploading image.');
          });
      } else {
        resolve(''); // Si no hay imagen, devuelve una cadena vacía
      }
    });
  }

  ngOnInit() {
    this.obtenerEstados(); // Inicializa la lista de estados
    this.obtenerCiudades();
  }

  onSegmentChange(event: any) {
    this.selectedSegment = event.detail.value;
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

  formatoNumeroM(event: any) {
    let value = event.target.value;
    value = value.replace(/[^0-9.]/g, '');
    let [integerPart, decimalPart] = value.split('.');
    if (integerPart) {
      integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    value = decimalPart !== undefined ? `${integerPart}.${decimalPart}` : integerPart;
    this.Npropiedad.precioM = value;
  }

  formatoNumeroV(event: any) {
    let value = event.target.value;
    value = value.replace(/[^0-9.]/g, '');
    let [integerPart, decimalPart] = value.split('.');
    if (integerPart) {
      integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    value = decimalPart !== undefined ? `${integerPart}.${decimalPart}` : integerPart;
    this.Npropiedad.precioV = value;
  }

  agregarPropiedad() {
    const campos = [
      { campo: 'clave', mensaje: 'El campo "clave" es obligatorio' },
      { campo: 'transaccion', mensaje: 'El campo "tipo de venta" es obligatorio' },
      { campo: 'estado', mensaje: 'El campo "estado" es obligatorio' },
      { campo: 'ciudad', mensaje: 'El campo "ciudad" es obligatorio' },
      { campo: 'colonia', mensaje: 'El campo "colonia" es obligatorio' }
    ];
  
    for (const { campo, mensaje } of campos) {
      if (!this.Npropiedad[campo] || this.Npropiedad[campo].trim() === "") {
        this.presentToast(mensaje, 'warning');
        return;
      }
    }

    // Subir imágenes en paralelo
    Promise.all([this.SubirIMG1(), this.SubirIMG2(), this.SubirIMG3()]).then(([imageUrl1, imageUrl2, imageUrl3]) => {
      this.Npropiedad.img = imageUrl1;
      this.Npropiedad.img2 = imageUrl2;
      this.Npropiedad.img3 = imageUrl3;

      this.servicioBackendService.agregarPropiedad(this.Npropiedad).subscribe(
        response => {
          console.log('Propiedad agregada:', response);
          this.presentToast('Propiedad agregada con éxito', 'success');
          this.router.navigateByUrl("/administrar");
        },
        error => {
          console.error('Error al agregar la propiedad:', error);
          this.presentToast('Error al agregar la propiedad', 'danger');
        }
      );
    }).catch(error => {
      console.error('Error uploading image:', error);
      this.presentToast('Error al subir la imagen', 'danger');
    });
  }

  ///////////////////Estado////////////////////////////////
  obtenerEstados() {
    this.EstadoServ.obtenerEstados().subscribe(
      data => {
        this.estados = data;
        console.log(this.estados);
      },
      error => {
        console.error('Error al obtener los estados:', error);
      }
    );
  }
  
  agregarEstado() {
    if (this.NEstado.estado !== "") {
      this.EstadoServ.agregarEstado(this.NEstado).subscribe(
        response => {
          console.log('Estado agregado:', response);
          this.presentToast('Estado agregado con éxito', 'success');
          window.location.reload();
        },
        error => {
          console.error('Error al agregar el Estado:', error);
          this.presentToast('Error al agregar el Estado', 'danger');
        }
      );
    } else {
      this.presentToast('Por favor, completa todos los campos requeridos', 'warning');
    }
  }

  eliminarEstado(estado: string) {
    if(confirm('¿Quieres eliminar el estado?: ' + estado)){
      this.EstadoServ.eliminarEstado(estado).subscribe(
        response => {
          console.log('Estado eliminado:', response);
          window.location.reload();
        },
        error => {
          console.error('Error al eliminar el Estado:', error);
          this.presentToast('Error al eliminar el Estado', 'danger');
        }
      );
    }
  }

  //////////////////////// Ciudades ////////////////////////
  obtenerCiudades() {
    this.CiuServ.obtenerCiudades().subscribe(
      data => {
        this.ciudades = data;
        console.log(this.ciudades);
      },
      error => {
        console.error('Error al obtener las ciudades:', error);
      }
    );
  }

filtroEst_Ciu() {
  // Usar Npropiedad.estado en lugar de estadoS
  const estadoSeleccionado = this.Npropiedad.estado;
  
  if (estadoSeleccionado) {
    this.CiuServ.obtenerCiudades().subscribe(
      data => {
        this.ciudades = data.filter(ciudad => ciudad.estado === estadoSeleccionado);
        // Limpiar ciudad seleccionada cuando cambia el estado
        this.Npropiedad.ciudad = '';
        console.log('Ciudades filtradas:', this.ciudades);
      },
      error => {
        console.error('Error al obtener las ciudades:', error);
        this.ciudades = [];
      }
    );
  } else {
    this.ciudades = [];
    this.Npropiedad.ciudad = '';
  }
}

  agregarCiudad() {
    if (this.Nciudad.ciudad !== "") {
      this.CiuServ.agregarCiudad(this.Nciudad).subscribe(
        response => {
          console.log('Ciudad agregada:', response);
          this.presentToast('Ciudad agregada con éxito', 'success');
          window.location.reload();
        },
        error => {
          console.error('Error al agregar la Ciudad:', error);
          this.presentToast('Error al agregar la Ciudad', 'danger');
        }
      );
    } else {
      this.presentToast('Por favor, completa todos los campos requeridos', 'warning');
    }
  }

  eliminarCiudad(ciudad: string, estado: string) {
    if(confirm('¿Quieres eliminar la ciudad?: ' + ciudad)){
      this.CiuServ.eliminarCiudad(ciudad, estado).subscribe(
        response => {
          console.log('Ciudad eliminada:', response);
          window.location.reload();
        },
        error => {
          console.error('Error al eliminar la Ciudad:', error);
          this.presentToast('Error al eliminar la Ciudad', 'danger');
        }
      );
    }
  }

  eliminarImagen(imageUrl: string) {
    if (confirm('¿Quieres eliminar esta imagen?')) {
      this.http.post<{ success: boolean }>(`${environment.apiUrl}/delete`, { path: imageUrl }, { headers: this.getAuthHeaders() })
        .subscribe(response => {
          if (response.success) {
            this.imageSrc = null;
            this.fileToUpload = null;
            this.imageSrc2 = null;
            this.fileToUpload2 = null;
            this.imageSrc3 = null;
            this.fileToUpload3 = null;
            this.presentToast('Imagen eliminada con éxito', 'success');
          } else {
            this.presentToast('Error al eliminar la imagen', 'danger');
          }
        }, error => {
          console.error('Error al eliminar la imagen:', error);
          this.presentToast('Error al eliminar la imagen', 'danger');
        });
    }
  }
}