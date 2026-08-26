import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  constructor() { }

  async generatePDFFromContent(content: HTMLElement, filename: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        // Dimensiones exactas para una hoja A4 en píxeles (a 96 DPI)
        const a4Width = 794;   // 210mm * 96 / 25.4 ≈ 794px
        const a4Height = 1123; // 297mm * 96 / 25.4 ≈ 1123px
        
        // Crear una ventana con dimensiones exactas A4
        const printWindow = window.open('', '_blank', `width=${a4Width},height=${a4Height},scrollbars=no`);
        
        if (!printWindow) {
          throw new Error('No se pudo abrir la ventana de impresión. Por favor, permite ventanas emergentes.');
        }

        // Clonar el contenido
        const clonedContent = content.cloneNode(true) as HTMLElement;
        
        // Limpiar estilos que podrían interferir
        this.cleanStylesForPrint(clonedContent);
        
        // Escribir el contenido en la nueva ventana
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Generando PDF</title>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <style>
                /* Reset para impresión */
                body, html {
                  margin: 0;
                  padding: 0;
                  width: 100%;
                  height: 100%;
                  overflow: hidden;
                }
                
                /* Contenedor principal con dimensiones A4 */
                .pdf-container {
                  width: 210mm;
                  height: 297mm;
                  margin: 0;
                  padding: 10mm;
                  box-sizing: border-box;
                  background: white;
                }
                
                /* Importar fuentes */
                @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@700&family=Roboto:wght@600&display=swap');
                
                /* Definir fuente Lovelace como fallback */
                @font-face {
                  font-family: 'Lovelace';
                  src: local('Georgia'), local('Times New Roman');
                  font-weight: normal;
                  font-style: normal;
                }
                
                /* Estilo General para el Contenido */
                h1 {
                  font-family: 'Open Sans', sans-serif;
                  font-size: 28.8px;
                  font-weight: 700;
                  margin: 12px 0;
                  text-align: center;
                }

                .direc {
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  text-align: center;
                }

                h2 {
                  margin-top: -15px;
                  font-family: 'Roboto', sans-serif;
                  font-size: 32px;
                  font-weight: 600;
                  text-align: center;
                  color: rgb(34, 34, 34);
                }

                h3 {
                  font-family: 'Times New Roman', Times, serif;
                  font-weight: bold;
                  margin-top: 2px;
                  margin-bottom: -1px;
                  font-size: 20px;
                }

                .au {
                  text-align: center;
                }

                .pla {
                  margin-top: 20px;
                }

                .descripcion {
                  font-size: 16.2px;
                  text-align: center;
                  padding: 0 10px;
                }

                .logo {
                  width: 100%;
                  max-width: 100px;
                  height: auto;
                  display: block;
                  margin: 0 auto;
                }

                .azul {
                  background-color: #24283A;
                  padding: 1.8px;
                  height: auto;
                  min-height: 60px;
                  margin-top: 20px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                }

                .azul h1 {
                  color: #fff;
                  font-family: 'Lovelace', serif;
                  font-size: 28px;
                  padding: 5px;
                }

                .Precios, .Precios1 {
                  font-family: 'Lovelace', serif;
                  font-weight: bold;
                  text-align: center;
                  font-size: 26px;
                  margin: 5px 0;
                }

                .Precios1 {
                  font-size: 35px;
                }

                .linea {
                  margin: 10px auto;
                  border-top: 3px solid black;
                  width: 90%;
                }

                .cuadro {
                  margin: 0;
                  padding: 0;
                  width: 100%;
                  height: 100%;
                }

                .foto1, .foto-1, .foto2, .planoo {
                  width: 100%;
                  max-width: 480px;
                  height: auto;
                  display: block;
                  margin: 0 auto;
                }

                .planoo {
                  max-width: 640px;
                  max-height: 470px;
                }

                .Cazul {
                  background-color: #24283A;
                  color: #fff;
                  font-family: 'Roboto', sans-serif;
                  margin: 10px 0;
                  padding: 10px;
                  border-radius: 5px;
                }

                .i-peque {
                  margin: 10px auto;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  width: 60px;
                }

                .datos {
                  padding: 0;
                  margin: 10px 0;
                  text-align: center;
                  font-size: 21px;
                }

                .dato {
                  font-size: 18px;
                }

                ion-grid {
                  width: 100%;
                  padding: 0;
                  margin: 0;
                }

                ion-row {
                  margin: 0;
                  padding: 0;
                  width: 100%;
                }

                ion-col {
                  padding: 5px;
                  margin: 0;
                }

                /* Asegurar que los colores se impriman correctamente */
                * {
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                  box-sizing: border-box;
                }

                .no-print {
                  display: none !important;
                }
              </style>
            </head>
            <body>
              <div class="pdf-container cuadro">
                ${clonedContent.outerHTML}
              </div>
            </body>
          </html>
        `);
        
        printWindow.document.close();
        
        // Esperar a que la ventana se cargue completamente
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Configuración de html2canvas para capturar exactamente el contenido A4
        const canvas = await html2canvas(printWindow.document.body, {
          scale: 3, // Mayor escala para mejor calidad
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          width: a4Width,
          height: a4Height,
          windowWidth: printWindow.document.documentElement.scrollWidth,
          windowHeight: printWindow.document.documentElement.scrollHeight
        });
        
        // Cerrar la ventana de impresión
        printWindow.close();
        
        // Crear el PDF con dimensiones A4
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgData = canvas.toDataURL('image/jpeg', 1.0);
        
        // Añadir imagen al PDF ocupando toda la página
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        
        // Guardar el PDF
        pdf.save(filename);
        
        resolve();
      } catch (error) {
        console.error('Error al generar el PDF:', error);
        reject(error);
      }
    });
  }

  private cleanStylesForPrint(element: HTMLElement): void {
    // Eliminar clases que no son necesarias para impresión
    const classesToRemove = ['no-print'];
    classesToRemove.forEach(className => {
      const elements = element.getElementsByClassName(className);
      while (elements.length > 0) {
        elements[0].classList.remove(className);
      }
    });

    // Asegurar que los estilos de visualización sean apropiados para impresión
    const allElements = element.getElementsByTagName('*');
    for (let i = 0; i < allElements.length; i++) {
      const el = allElements[i] as HTMLElement;
      if (el.style.display === 'none') {
        el.style.display = 'block';
      }
    }
  }
}