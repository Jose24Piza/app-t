import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatearPrecio } from '../utils/precio.util';
import { cityLabel } from '../utils/propiedad-labels.util';

@Component({
  selector: 'app-ficha-tecnica',
  templateUrl: './ficha-tecnica.page.html',
  styleUrls: ['./ficha-tecnica.page.scss'],
})
export class FichaTecnicaPage implements OnInit {
  @ViewChild('content', { static: false }) content!: ElementRef;

  // Precios guardados como string y a veces con comas (ver utils/precio.util.ts);
  // se expone así para poder llamarlo desde el HTML como formatearPrecio(propiedad.price)
  formatearPrecio = formatearPrecio;
  cityLabel = cityLabel;

  propiedad: any = {};
  clave: string | null = '';
  isLoading: boolean = false;

  // La ficha técnica solo muestra hasta 3 fotos, en el orden en que vienen
  // de la galería (propiedad.images, ya ordenadas por "order" desde el
  // backend). El layout (1, 2 o 3 columnas) se decide según cuántas haya.
  get fotosFicha(): any[] {
    return (this.propiedad?.images || []).slice(0, 3);
  }

  constructor(        
    private router: Router,
    private servicioBackendService: ServicioBackendService,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.clave = this.route.snapshot.paramMap.get('clave');
    if (this.clave) {
      this.obtenerPropiedad(this.clave);
    }
  }

  obtenerPropiedad(clave: string) {
    this.servicioBackendService.obtenerPropiedad(clave).subscribe(
      data => {
        this.propiedad = data;
      },
      error => {
        console.error('Error al obtener la propiedad:', error);
      }
    );
  }

  // Método mejorado para descargar el contenido como PDF
  async downloadPDF() {
    this.isLoading = true;
    
    try {
      // Ocultar elementos que no deben aparecer en el PDF
      this.hideElements();
      
      // Esperar a que se actualice la vista
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const data = this.content.nativeElement;
      
      // Configuración optimizada de html2canvas
      const canvas = await html2canvas(data, {
        scale: 3, // Escala equilibrada entre calidad y rendimiento
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Asegurar que los estilos se apliquen correctamente en el clon
          this.applyPrintStyles(clonedDoc);
        }
      });

      // Restaurar elementos ocultos
      this.showElements();

      const imgWidth = 210; // Ancho de la página A4 en mm
      const imgHeight = canvas.height * imgWidth / canvas.width;

      // Convertir la imagen a base64
      const contentDataURL = canvas.toDataURL('image/png', 1.0);
      const nombreArchivo = `Ficha_Tecnica_${this.clave}.pdf`;

      // Desde computadora (pantalla ancha) todo debe caber en una sola hoja,
      // sin importar qué tan largo salga el contenido: se genera una página
      // de tamaño personalizado (ancho A4, alto = el del contenido) en vez
      // de la A4 estándar. En celular/pantallas chicas no importa que queden
      // 2 hojas, así que ahí se deja el corte automático de siempre.
      if (window.innerWidth >= 768) {
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: [imgWidth, imgHeight],
        });
        pdf.addImage(contentDataURL, 'PNG', 0, 0, imgWidth, imgHeight);
        pdf.save(nombreArchivo);
      } else {
        const pageHeight = 450; // Alto de "página" usado para cortar el contenido largo
        let heightLeft = imgHeight;
        let position = 0;

        const pdf = new jsPDF('p', 'mm', 'a4');

        // Añadir la primera página
        pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Añadir páginas adicionales si el contenido es muy largo
        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(contentDataURL, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        pdf.save(nombreArchivo);
      }
      
    } catch (error) {
      console.error('Error al generar el PDF:', error);
    } finally {
      this.isLoading = false;
    }
  }

  // Ocultar elementos que no deben aparecer en el PDF
  private hideElements() {
    const elementsToHide = document.querySelectorAll('.no-print');
    elementsToHide.forEach(el => {
      (el as HTMLElement).style.display = 'none';
    });
  }

  // Mostrar elementos nuevamente
  private showElements() {
    const elementsToShow = document.querySelectorAll('.no-print');
    elementsToShow.forEach(el => {
      (el as HTMLElement).style.display = '';
    });
  }

  // Aplicar estilos específicos para impresión
  private applyPrintStyles(clonedDoc: Document) {
    const style = clonedDoc.createElement('style');
    style.innerHTML = `
      @media print {
        body { 
          -webkit-print-color-adjust: exact !important; 
          print-color-adjust: exact !important;
        }
        .pdf-container {
          box-shadow: none !important;
          margin: 0 !important;
          padding: 0 !important;
        }
      }
    `;
    clonedDoc.head.appendChild(style);
  }
}