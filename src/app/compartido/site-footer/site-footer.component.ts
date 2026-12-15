import { Component } from '@angular/core';

// Pie de página común de las páginas públicas (solo en computadora y tableta;
// en celular se oculta y estas páginas quedan en el menú lateral).
@Component({
  selector: 'app-site-footer',
  templateUrl: './site-footer.component.html',
  styleUrls: ['./site-footer.component.scss'],
})
export class SiteFooterComponent {
  anio = 2027;

  legales = [
    { titulo: 'Preguntas frecuentes', url: '/dudas' },
    { titulo: 'Términos y condiciones', url: '/terminos' },
    { titulo: 'Aviso de privacidad', url: '/aviso' },
  ];

  // Mismos números que en la página de Contacto
  oficinas = [
    { ciudad: 'Ciudad Juárez', telefono: '656 579 2750', whatsapp: '526565792750' },
    { ciudad: 'Chihuahua', telefono: '614 477 9231', whatsapp: '526144779231' },
    { ciudad: 'Querétaro', telefono: '442 451 1610', whatsapp: '524424511610' },
  ];
}
