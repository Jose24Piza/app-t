import { Component } from '@angular/core';
import { AuthService } from '../../auth.service';
import { abrirWhatsApp } from '../../utils/whatsapp.util';

// Barra superior común de las páginas públicas.
// En computadora muestra los enlaces principales; en celular quedan en el menú lateral.
@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.component.html',
  styleUrls: ['./site-header.component.scss'],
})
export class SiteHeaderComponent {
  enlaces = [
    { titulo: 'Inicio', url: '/inicio' },
    { titulo: 'Propiedades', url: '/catalogo' },
    { titulo: 'Servicios', url: '/servicios' },
    { titulo: 'Proceso', url: '/proceso' },
    { titulo: 'Conócenos', url: '/conocenos' },
    { titulo: 'Contacto', url: '/contacto' },
  ];

  constructor(private authService: AuthService) {}

  // Se evalúa en cada detección de cambios: al iniciar o cerrar sesión
  // (o al vencer el token) el acceso a Administrar aparece o desaparece solo.
  get sesionIniciada(): boolean {
    return this.authService.isLoggedIn();
  }

  contactar() {
    abrirWhatsApp('Hola, me gustaría obtener más información.');
  }
}
