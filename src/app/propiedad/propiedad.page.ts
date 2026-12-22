import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ServicioBackendService } from '../servicio-backend.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatearPrecio, tienePrecio } from '../utils/precio.util';
import { cityLabel, typeLabel, categoryLabel, acquisitionStageLabel } from '../utils/propiedad-labels.util';
import { abrirWhatsApp } from '../utils/whatsapp.util';
import { AuthService } from '../auth.service';
import { ROLES_FICHA } from '../utils/roles.util';

@Component({
  selector: 'app-propiedad',
  templateUrl: './propiedad.page.html',
  styleUrls: ['./propiedad.page.scss'],
})
export class PropiedadPage implements OnInit {

  // Precios guardados como string y a veces con comas (ver utils/precio.util.ts);
  // se expone así para poder llamarlo desde el HTML como formatearPrecio(propiedad.price)
  formatearPrecio = formatearPrecio;
  tienePrecio = tienePrecio;
  cityLabel = cityLabel;
  typeLabel = typeLabel;
  categoryLabel = categoryLabel;
  acquisitionStageLabel = acquisitionStageLabel;

  propiedad: any = {};

  // Datos del mensaje
  formData = {
    clave: '',   // se autocompleta con propiedad.code al cargar la propiedad
    name: '',
    phone: '',
    email: '',
    message: ''
  };

  guardando: boolean = false;

  // El botón "Generar ficha técnica" aparece para cualquier usuario con sesión
  mostrarFichaTecnica: boolean = false;

  // Índice de la imagen mostrada en grande en la galería (estilo Mercado Libre)
  imagenActual: number = 0;

  // ✅ Variables para el modal de imágenes
  showImageModal: boolean = false;
  selectedImage: string = '';

  @ViewChild('content', { static: false }) content!: ElementRef;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private toastController: ToastController,
    private authService: AuthService,
  ) { }

  // En cada entrada (Ionic reutiliza la página y pudo cambiar la sesión)
  ionViewWillEnter() {
    this.mostrarFichaTecnica = this.authService.isLoggedIn() && this.authService.hasRole(ROLES_FICHA);
  }

  ngOnInit() {
    const clave = this.route.snapshot.paramMap.get('clave');
    if (clave) {
      this.obtenerPropiedad(clave);
    }
  }

  obtenerPropiedad(clave: string) {
    this.servicioBackendService.obtenerPropiedad(clave).subscribe(
      data => {
        this.propiedad = data;
        this.imagenActual = 0;
        this.formData.clave = data?.code || clave; // autocompleta el campo del formulario
        console.log('Propiedad cargada:', this.propiedad);
      },
      error => {
        console.error('Error al obtener la propiedad:', error);
      }
    );
  }

  seleccionarImagen(indice: number) {
    this.imagenActual = indice;
  }

  imagenAnterior(event?: Event) {
    event?.stopPropagation(); // no abrir el modal al usar las flechas
    const total = this.propiedad?.images?.length || 0;
    if (total) this.imagenActual = (this.imagenActual - 1 + total) % total;
  }

  imagenSiguiente(event?: Event) {
    event?.stopPropagation();
    const total = this.propiedad?.images?.length || 0;
    if (total) this.imagenActual = (this.imagenActual + 1) % total;
  }

  // ✅ Método para abrir imagen ampliada
  openImage(imageUrl: string) {
    if (imageUrl) {
      this.selectedImage = imageUrl;
      this.showImageModal = true;
      // Prevenir scroll del body
      document.body.style.overflow = 'hidden';
    }
  }

  // ✅ Método para cerrar imagen
  closeImage() {
    this.showImageModal = false;
    this.selectedImage = '';
    // Restaurar scroll del body
    document.body.style.overflow = '';
  }

  // Mandar a página para generar ficha técnica
  Ficha(clave: string) {
    this.router.navigate(['/ficha-tecnica', clave]);
  }

  // Método para descargar el contenido como PDF
  downloadPDF() {
    const data = this.content.nativeElement;
    html2canvas(data, {
      logging: true,
      useCORS: true,
      scale: 2
    }).then(canvas => {
      const imgWidth = 208;
      const imgHeight = canvas.height * imgWidth / canvas.width;
      const contentDataURL = canvas.toDataURL('image/png');
      let pdf = new jsPDF('p', 'mm', 'a4');
      const position = 0;
      pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
      pdf.save('Detalles_de_la_Propiedad.pdf');
    });
  }

  // Botón "Enviar mensaje": guarda el contacto en la BD (tabla "leads",
  // compartida con el CRM).
  enviarMensaje() {
    const { clave, name, phone, email, message } = this.formData;

    if (!name || !phone) {
      console.warn('Nombre y teléfono son requeridos');
      return;
    }

    this.guardando = true;
    this.servicioBackendService.crearLead({
      name,
      phone,
      email,
      message: `Propiedad ${clave || 'no especificada'}.\n${message || ''}`,
      type: 'informacion',
    }).subscribe(
      () => {
        this.guardando = false;
        this.presentToast('Mensaje enviado, en breve te contactaremos.', 'success');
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

  // Botón flotante de WhatsApp — contacto rápido, independiente del
  // formulario. Ya conocemos la propiedad que se está viendo, así que el
  // mensaje la menciona directamente.
  contactarPorWhatsApp() {
    const clave = this.propiedad?.code;
    const mensaje = clave
      ? `Hola, me gustaría obtener información sobre la propiedad ${clave}.`
      : 'Hola, me gustaría obtener más información.';
    abrirWhatsApp(mensaje);
  }
}