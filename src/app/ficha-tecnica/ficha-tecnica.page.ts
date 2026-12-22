import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ServicioBackendService } from '../servicio-backend.service';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { limpiarPrecio } from '../utils/precio.util';
import { cityLabel } from '../utils/propiedad-labels.util';

// Hoja tamaño carta a 96 dpi
const ANCHO_HOJA = 816;

// Íconos de la banda de características (trazos SVG de 24 x 24). Se convierten
// a PNG porque html2canvas no dibuja bien los <svg> en línea y en el PDF se
// perdían.
const TRAZOS_ICONOS: Record<string, string> = {
  cama: 'M2 19V5h2v9h7V8h8a3 3 0 0 1 3 3v8h-2v-2H4v2zm5-6.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  gota: 'M12 2s-7 7.6-7 12.5a7 7 0 0 0 14 0C19 9.6 12 2 12 2zm-2.6 13.3c.3 1.5 1.5 2.6 3 2.8l-.2 1.5a5 5 0 0 1-4.3-4z',
  edificio: 'M4 22V2h11v5h5v15zm2-2h2v-2H6zm0-4h2v-2H6zm0-4h2v-2H6zm0-4h2V6H6zm4 12h2v-2h-2zm0-4h2v-2h-2zm0-4h2v-2h-2zm0-4h2V6h-2zm6 12h2v-2h-2zm0-4h2v-2h-2zm0-4h2v-2h-2z',
  casa: 'M12 3 1.5 12H5v9h5.5v-6h3v6H19v-9h3.5z',
};

function iconoPng(trazo: string): string {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 96; // 4x para que se vea nítido en el PDF
  const contexto = lienzo.getContext('2d');
  if (!contexto) return '';
  contexto.scale(4, 4);
  contexto.fillStyle = '#ffffff';
  contexto.fill(new Path2D(trazo));
  return lienzo.toDataURL('image/png');
}

@Component({
  selector: 'app-ficha-tecnica',
  templateUrl: './ficha-tecnica.page.html',
  styleUrls: ['./ficha-tecnica.page.scss'],
})
export class FichaTecnicaPage implements OnInit {
  @ViewChild('hoja') hoja?: ElementRef<HTMLElement>;
  @ViewChild('visor') visor?: ElementRef<HTMLElement>;
  @ViewChild('archivo') archivo?: ElementRef<HTMLInputElement>;

  propiedad: any = null;
  clave: string = '';
  error: string = '';
  isLoading: boolean = false;
  escala: number = 1; // para que la hoja quepa en pantallas angostas

  // Fotos de la galería: portada primero y luego según su orden
  galeria: string[] = [];
  // Planos guardados en la propiedad (tabla property_plans), en su orden
  planosGuardados: string[] = [];
  // Plano que sale en la hoja: por defecto el primero guardado; también se puede
  // elegir otro, una foto de la galería o subir uno desde el equipo (este último
  // solo se usa para este PDF).
  plano: string = '';
  // true si ya se decidió generar la ficha sin plano (no se vuelve a preguntar)
  confirmadoSinPlano = false;
  // true si se pidió subir el plano desde el aviso: al elegirlo se genera el PDF
  private generarAlSubir = false;

  // Datos de la hoja, armados a partir de los campos de la propiedad
  ubicacion = '';
  precio = '';
  // Precio comercial: solo sale en la hoja si está capturado
  precioComercial = '';
  // Texto fijo que explica el tipo de operación (remate, renta, compraventa…)
  descripcionTipo: string[] = [];
  // Descripción capturada de la propiedad (sección "Notas")
  private notasCompletas = '';
  // Adeudos capturados (agua, luz y predial) y fecha de su última actualización
  adeudos: { nombre: string, valor: string }[] = [];
  fechaAdeudos = '';
  caracteristicas: { nombre: string, valor: string, icono: string }[] = [];
  iconos: Record<string, string> = Object.keys(TRAZOS_ICONOS).reduce(
    (iconos, nombre) => ({ ...iconos, [nombre]: iconoPng(TRAZOS_ICONOS[nombre]) }),
    {} as Record<string, string>
  );

  constructor(
    private servicioBackendService: ServicioBackendService,
    private route: ActivatedRoute,
    private alertCtrl: AlertController,
  ) { }

  ngOnInit() {
    this.clave = this.route.snapshot.paramMap.get('clave') || '';
    this.servicioBackendService.obtenerPropiedadAdmin(this.clave).subscribe({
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

  // Foto principal: la primera de la galería que no se use como plano
  get foto(): string {
    return this.galeria.find(url => url !== this.plano) || '';
  }

  // Las notas se recortan para que todo quepa en una hoja (con adeudos o con plano
  // la foto cede espacio, así que se acortan un poco).
  get notas(): string {
    const limite = this.plano ? 380 : this.adeudos.length ? 520 : 650;
    if (this.notasCompletas.length <= limite) return this.notasCompletas;
    return this.notasCompletas.slice(0, limite).replace(/\s+\S*$/, '') + '…';
  }

  elegirPlano(url: string) {
    this.plano = this.plano === url ? '' : url;
    this.confirmadoSinPlano = !this.plano;
  }

  quitarPlano() {
    this.plano = '';
    this.confirmadoSinPlano = true; // lo quitó a propósito: no se le vuelve a pedir
  }

  abrirSelectorPlano() {
    this.generarAlSubir = false;
    this.archivo?.nativeElement.click();
  }

  subirPlano(evento: Event) {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    if (!archivo) return;
    const lector = new FileReader();
    lector.onload = () => {
      this.plano = String(lector.result);
      this.confirmadoSinPlano = false;
      if (this.generarAlSubir) {
        this.generarAlSubir = false;
        // espera a que la hoja se vuelva a dibujar con el plano antes de capturarla
        setTimeout(() => this.downloadPDF(), 400);
      }
    };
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

    this.planosGuardados = [...(p.plans || [])]
      .sort((a, b) => a.order - b.order || a.id - b.id)
      .map(plano => plano.url);
    this.plano = this.planosGuardados[0] || '';

    // "ADICION ORIENTAL - Ciudad Juárez" (la colonia tal como está capturada)
    const colonia = (p.colonia || '').trim();
    const ciudad = cityLabel(p.city);
    this.ubicacion = [colonia, ciudad].filter(Boolean).join(' - ') || p.title;

    // "$1,650,000.00"
    const monto = Number(limpiarPrecio(p.price));
    this.precio = monto > 0
      ? '$' + monto.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : 'A consultar';

    const comercial = Number(limpiarPrecio(p.commercialPrice1));
    this.precioComercial = comercial > 0
      ? '$' + comercial.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : '';

    // Explicación del tipo de operación (mismos textos que la versión anterior)
    this.descripcionTipo = [];
    if (p.category === 'remate') {
      this.descripcionTipo.push('Las cesiones de derechos o normalmente conocidas como remates bancarios, son cuando una persona adquiere un crédito hipotecario ante una institución financiera, lo incumple o deja de pagar y entra a cartera vencida. La institución pone a la venta los derechos del crédito por un tercero del bien inmueble en garantía, recuperando por este medio el préstamo otorgado.');
    } else if (p.category === 'renta') {
      this.descripcionTipo.push('Es un acuerdo donde el propietario (arrendador) cede el uso de un inmueble al inquilino (arrendatario) a cambio de un pago mensual, donde el inquilino paga por el derecho de uso, mientras que el propietario sigue siendo responsable de los gastos como hipoteca, impuestos y mantenimiento general.');
    } else if (p.category === 'compra_venta') {
      this.descripcionTipo.push('La compraventa es el contrato mediante el cual una persona (el vendedor o propietario) se obliga a transferir la propiedad de un inmueble a otra persona (el comprador), a cambio del pago de un precio cierto en dinero.');
    }
    if (p.businessLine === 'credito' || p.category === 'credito') {
      this.descripcionTipo.push('Esta propiedad se puede adquirir mediante crédito hipotecario.');
    }

    // Adeudos: monto en pesos si es un número; si no, el texto tal como se capturó
    const adeudo = (valor: any) => {
      const texto = String(valor ?? '').trim();
      if (!texto) return '';
      const numero = Number(limpiarPrecio(texto));
      return /^[\d.,\s$]+$/.test(texto) && isFinite(numero)
        ? '$' + numero.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : texto;
    };
    this.adeudos = [
      { nombre: 'Agua', valor: adeudo(p.waterDebt) },
      { nombre: 'Luz', valor: adeudo(p.electricityDebt) },
      { nombre: 'Predial', valor: adeudo(p.propertyTaxDebt) },
    ].filter(a => a.valor);
    const [anio, mes, dia] = String(p.debtsUpdateDate || '').slice(0, 10).split('-');
    this.fechaAdeudos = anio && mes && dia ? `${dia}/${mes}/${anio}` : '';

    this.notasCompletas = (p.description || '').replace(/\s+/g, ' ').trim() || 'Sin notas adicionales.';

    // "204.00 m²" o "N/A"
    const metros = (valor: any) => Number(valor) > 0
      ? Number(valor).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m²'
      : 'N/A';
    this.caracteristicas = [
      { nombre: 'Habitaciones', valor: p.bedrooms ? String(p.bedrooms) : 'N/A', icono: 'cama' },
      { nombre: Number(p.bathrooms) > 1 ? 'Baños' : 'Baño', valor: p.bathrooms ? String(p.bathrooms) : 'N/A', icono: 'gota' },
      { nombre: 'Terreno', valor: metros(p.terrainMeters), icono: 'edificio' },
      { nombre: 'Construcción', valor: metros(p.constructionMeters), icono: 'casa' },
    ];
  }

  // Botón "Descargar PDF": si la propiedad no tiene un plano guardado (ni se eligió
  // uno), primero se pide. El plano solo se usa para este PDF; no se guarda.
  async descargarFicha() {
    if (this.plano || this.confirmadoSinPlano) {
      await this.downloadPDF();
      return;
    }
    const aviso = await this.alertCtrl.create({
      header: 'Falta el plano',
      message: 'Esta propiedad no tiene un plano guardado. Sube uno para incluirlo en la ficha; solo se usa en este PDF y no se guarda en la propiedad.',
      buttons: [
        {
          text: 'Subir plano',
          handler: () => {
            this.generarAlSubir = true;
            this.archivo?.nativeElement.click();
          },
        },
        {
          text: 'Generar sin plano',
          handler: () => {
            this.confirmadoSinPlano = true;
            this.downloadPDF();
          },
        },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await aviso.present();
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
