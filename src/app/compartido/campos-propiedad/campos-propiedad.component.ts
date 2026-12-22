import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

// Campos del formulario de propiedades que comparten "Agregar" y "Editar":
// dirección exacta, detalles, remate y estatus, y datos catastrales y legales.
// Cada tarjeta tiene su "Mostrar al público" (showLocationInfo, showDetailsInfo,
// showAuctionInfo, showLegalInfo). Edita directamente el objeto `propiedad` que
// recibe, igual que el resto de los campos de la página.
@Component({
  selector: 'app-campos-propiedad',
  templateUrl: './campos-propiedad.component.html',
  styleUrls: ['./campos-propiedad.component.scss'],
})
export class CamposPropiedadComponent implements OnChanges {
  @Input() propiedad: any = {};

  // "Precio pendiente": el precio se guarda vacío (null) y se muestra como PENDIENTE
  precioPendiente = false;

  readonly procesosLegales = [
    { valor: 'cesion', texto: 'Cesión de derechos' },
    { valor: 'dacion', texto: 'Dación en pago' },
    { valor: 'adjudicacion', texto: 'Adjudicación' },
    { valor: 'escritura', texto: 'Escritura' },
  ];

  ngOnChanges(cambios: SimpleChanges) {
    // Al editar, la propiedad llega ya cargada: precio null = pendiente
    if (cambios['propiedad']) this.precioPendiente = this.propiedad?.price === null;
  }

  alternarPrecioPendiente(pendiente: boolean) {
    this.precioPendiente = pendiente;
    this.propiedad.price = pendiente ? null : '';
  }

  // La BD guarda fecha y hora; el campo de fecha solo necesita AAAA-MM-DD
  soloFecha(valor: any): string {
    return valor ? String(valor).slice(0, 10) : '';
  }

  asignarFecha(campo: string, evento: any) {
    this.propiedad[campo] = evento?.detail?.value || null;
  }
}
