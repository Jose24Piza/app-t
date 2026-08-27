import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatearPrecio } from '../utils/precio.util';
import { cityLabel, typeLabel, categoryLabel, acquisitionStageLabel } from '../utils/propiedad-labels.util';

@Component({
  selector: 'app-propiedad',
  templateUrl: './propiedad.page.html',
  styleUrls: ['./propiedad.page.scss'],
})
export class PropiedadPage implements OnInit {

  // Precios guardados como string y a veces con comas (ver utils/precio.util.ts);
  // se expone así para poder llamarlo desde el HTML como formatearPrecio(propiedad.price)
  formatearPrecio = formatearPrecio;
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
  
  private readonly phoneNumber = '526144779231'; // Reemplaza con el número de WhatsApp real

  // ✅ Variables para el modal de imágenes
  showImageModal: boolean = false;
  selectedImage: string = '';

  @ViewChild('content', { static: false }) content!: ElementRef;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private servicioBackendService: ServicioBackendService
  ) { }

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
        this.formData.clave = data?.code || clave; // autocompleta el campo del formulario
        console.log('Propiedad cargada:', this.propiedad);
      },
      error => {
        console.error('Error al obtener la propiedad:', error);
      }
    );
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

  sendWhatsAppMessage() {
    // Obtener los valores del formulario
    const { clave, name, phone, email, message } = this.formData;

    // Validar campos requeridos
    if (!name || !phone) {
      // Puedes mostrar un toast o alerta aquí
      console.warn('Nombre y teléfono son requeridos');
      return;
    }

    // Crear el mensaje en el formato adecuado para WhatsApp
    const whatsappMessage = `*Nuevo contacto desde la app*\n\n` +
                           `*Clave de la propiedad:* ${clave || 'No especificada'}\n` +
                           `*Nombre:* ${name}\n` +
                           `*Teléfono:* ${phone}\n` +
                           `*Email:* ${email || 'No especificado'}\n` +
                           `*Mensaje:* ${message || 'Sin mensaje adicional'}`;

    // Codificar el mensaje para URL
    const encodedMessage = encodeURIComponent(whatsappMessage);

    // Crear la URL de WhatsApp
    const whatsappURL = `https://wa.me/${this.phoneNumber}?text=${encodedMessage}`;

    // Abrir WhatsApp en una nueva ventana
    window.open(whatsappURL, '_blank');
  }
}