import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ServicioBackendService } from '../servicio-backend.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { formatearPrecio, limpiarPrecio } from '../utils/precio.util';
import { acquisitionStageLabel, cityLabel, typeLabel } from '../utils/propiedad-labels.util';

// Hoja tamaño carta a 96 dpi (igual que el diseño de referencia)
const ANCHO_HOJA = 816;

const ESTADOS: Record<string, string> = { juarez: 'Chih.', chihuahua: 'Chih.', queretaro: 'Qro.' };

// En la BD hay textos en MAYÚSCULAS: "GENERAL J.L. MONTERDE" -> "General J.L. Monterde"
function presentable(texto: string | null | undefined): string {
  const limpio = (texto || '').trim();
  if (limpio !== limpio.toUpperCase()) return limpio;
  return limpio
    .toLowerCase()
    .replace(/(^|[\s.\-(/])([a-záéíóúñü])/g, (_, antes, letra) => antes + letra.toUpperCase())
    .replace(/ (De|Del|La|Las|Los|Y)(?= )/g, (palabra) => palabra.toLowerCase());
}

@Component({
  selector: 'app-ficha-tecnica',
  templateUrl: './ficha-tecnica.page.html',
  styleUrls: ['./ficha-tecnica.page.scss'],
})
export class FichaTecnicaPage implements OnInit {
  @ViewChild('hoja') hoja?: ElementRef<HTMLElement>;
  @ViewChild('visor') visor?: ElementRef<HTMLElement>;

  propiedad: any = null;
  clave: string = '';
  error: string = '';
  isLoading: boolean = false;
  escala: number = 1; // para que la hoja quepa en pantallas angostas

  // Fotos de la galería: portada primero y luego según su orden
  galeria: string[] = [];
  // El plano no se guarda en la BD: se elige de la galería o desde el equipo,
  // y solo se usa para este PDF.
  plano: string = '';

  // Datos de la hoja, armados a partir de los campos de la propiedad
  titulo = '';
  direccion = '';
  precio = '';
  notaPrecio = '';
  notaVenta = '';
  datos: { nombre: string, valor: string }[] = [];
  parrafos: string[] = [];

  constructor(
    private servicioBackendService: ServicioBackendService,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.clave = this.route.snapshot.paramMap.get('clave') || '';
    this.servicioBackendService.obtenerPropiedad(this.clave).subscribe({
      next: (propiedad: any) => {
        this.prepararFicha(propiedad);
        setTimeout(() => this.ajustarEscala());
      },
      error: (error) => {
        console.error('Error al obtener la propiedad:', error);
        this.error = 'No se pudo cargar la propiedad.';
      }
    });
  }

  ionViewDidEnter() {
    this.ajustarEscala();
  }

  @HostListener('window:resize')
  ajustarEscala() {
    const ancho = this.visor?.nativeElement.clientWidth;
    if (ancho) this.escala = Math.min(1, (ancho - 24) / ANCHO_HOJA);
  }

  // Foto principal y segunda imagen: las primeras que no se usen como plano
  get fotos(): string[] {
    return this.galeria.filter(url => url !== this.plano).slice(0, 2);
  }

  elegirPlano(url: string) {
    this.plano = this.plano === url ? '' : url;
  }

  subirPlano(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => this.plano = String(lector.result);
    lector.readAsDataURL(archivo);
    input.value = ''; // permite volver a elegir el mismo archivo
  }

  fondo(url: string): string {
    return `url("${url}")`;
  }

  private prepararFicha(p: any) {
    this.propiedad = p;
    this.galeria = [...(p.images || [])]
      .sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.order - b.order)
      .map(imagen => imagen.url);

    const ciudad = cityLabel(p.city);
    const colonia = presentable(p.colonia);
    const calle = presentable(p.address);
    this.titulo = colonia ? `${colonia} · ${ciudad}` : p.title;
    this.direccion = [
      calle,
      // La dirección a veces ya incluye la colonia
      calle.toLowerCase().includes(colonia.toLowerCase()) ? '' : colonia,
      ciudad,
      ESTADOS[p.city],
    ].filter(Boolean).join(', ');

    const monto = Number(limpiarPrecio(p.price));
    this.precio = monto > 0 ? `$${formatearPrecio(p.price)}` : 'A consultar';

    const credito = p.businessLine === 'credito' || p.category === 'credito';
    const renta = p.category === 'renta' || p.businessLine === 'renta';
    const remate = p.category === 'remate' && !credito;
    // En remates no se aceptan créditos (ver Preguntas frecuentes)
    const soloContado = remate || p.businessLine === 'contado';

    const venta = remate ? 'Remate bancario'
      : credito ? 'Crédito hipotecario'
      : renta ? 'Renta'
      : p.businessLine === 'inversion' ? 'Inversión'
      : 'Compraventa';
    this.notaPrecio = ['MXN', soloContado ? 'Solo de contado' : renta ? 'Renta' : ''].filter(Boolean).join(' · ');
    this.notaVenta = remate ? 'Remate bancario · Pago únicamente de contado' : venta;

    const metros = (valor: any) => Number(valor) > 0 ? `${Number(valor).toLocaleString('en-US')} m²` : '';
    this.datos = [
      { nombre: 'Tipo de inmueble', valor: typeLabel(p.type) },
      { nombre: 'Terreno', valor: metros(p.terrainMeters) },
      { nombre: 'Construcción', valor: metros(p.constructionMeters) },
      { nombre: 'Recámaras', valor: p.bedrooms ? String(p.bedrooms) : '' },
      { nombre: 'Baños', valor: p.bathrooms ? String(p.bathrooms) : '' },
      { nombre: 'Tipo de venta', valor: venta },
      { nombre: 'Pago', valor: soloContado ? 'Solo contado, sin créditos' : '' },
      { nombre: 'Legal', valor: remate ? 'Cesión de derechos' : '' },
      {
        nombre: 'Etapa',
        valor: p.acquisitionStage && p.acquisitionStage !== 'sin_proceso'
          ? acquisitionStageLabel(p.acquisitionStage) : ''
      },
      {
        nombre: 'Fecha de remate',
        valor: p.auctionDate ? new Date(p.auctionDate).toLocaleDateString('es-MX', { timeZone: 'UTC' }) : ''
      },
    ].filter(dato => dato.valor);

    // Se recorta para que siempre quepa en una sola hoja
    let descripcion = (p.description || '').trim();
    if (descripcion.length > 700) {
      descripcion = descripcion.slice(0, 700).replace(/\s+\S*$/, '') + '…';
    }
    this.parrafos = descripcion.split(/\n+/).map((t: string) => t.trim()).filter(Boolean);
  }

  async downloadPDF() {
    if (!this.hoja) return;
    this.isLoading = true;

    // Se captura una copia fuera de pantalla a tamaño real, para que el PDF
    // salga igual en cualquier dispositivo sin importar la escala visible.
    const lienzo = document.createElement('div');
    lienzo.style.cssText = `position:fixed;left:-10000px;top:0;width:${ANCHO_HOJA}px`;
    const copia = this.hoja.nativeElement.cloneNode(true) as HTMLElement;
    lienzo.appendChild(copia);
    document.body.appendChild(lienzo);

    try {
      await document.fonts.ready;
      const canvas = await html2canvas(copia, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 215.9, 279.4);
      pdf.save(`Ficha_Tecnica_${this.clave}.pdf`);
    } catch (error) {
      console.error('Error al generar el PDF:', error);
      alert('No se pudo generar el PDF. Intenta de nuevo.');
    } finally {
      lienzo.remove();
      this.isLoading = false;
    }
  }
}
