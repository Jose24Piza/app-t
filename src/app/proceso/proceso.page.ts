import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-proceso',
  templateUrl: './proceso.page.html',
  styleUrls: ['./proceso.page.scss'],
})
export class ProcesoPage implements OnInit {

  // Pasos del proceso, en orden. La imagen de cada uno es
  // assets/imagenes/Proceso/<número>.png
  pasos = [
    { titulo: 'Agenda tu cita con un ejecutivo', descripcion: 'Primer contacto para conocer tus necesidades' },
    { titulo: 'Te brindamos mayor información sobre la propiedad y el proceso', descripcion: 'Asesoría completa y transparente' },
    { titulo: 'Realiza un apartado de la propiedad', descripcion: 'Asegura tu inversión' },
    { titulo: 'Verificación de disponibilidad con una institución financiera y viabilidad legal', descripcion: 'Dictamen legal exhaustivo' },
    { titulo: 'Firma de contrato(s)', descripcion: 'Seguridad jurídica garantizada' },
    { titulo: 'Pago del remate bancario a institución financiera y a Triomphe', descripcion: 'Transacción segura' },
    { titulo: 'Se firma cesión de derechos', descripcion: 'Transferencia legal de derechos' },
    { titulo: 'Etapas legales (portafolios)', descripcion: 'Proceso legal' },
    { titulo: 'Escrituración', descripcion: 'Formalización ante notario' },
    { titulo: 'Entrega de propiedad', descripcion: '¡Felicidades! Disfruta tu nueva propiedad' },
  ];

  constructor(private router: Router ) { }

  ngOnInit() {
  }

  Contacto(){
    this.router.navigateByUrl("/contacto")
  }

  Catalogo(){
    this.router.navigateByUrl("/catalogo")
  }
}
