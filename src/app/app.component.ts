import { Component } from '@angular/core';
import { AuthService } from './auth.service';
@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  //Nombre en el menu,  roteo de la paguian (Se ven en app-routing-modules.ts) y icono del meni
  public appPages = [
    { title: 'Inicio', url: '/inicio', icon: 'home' },
    { title: 'Servicios', url: '/servicios', icon: 'list' },
    { title: 'Propiedades', url: '/catalogo', icon: 'business' },
    { title: 'Contacto', url: '/contacto', icon: 'people' },
    { title: 'Conocenos', url: '/conocenos', icon: 'briefcase' },
    { title: 'Procesos', url: '/proceso', icon: 'document-text' },
    { title: 'Preguntas frecuentes', url: '/dudas', icon: 'help-circle' },
    { title: 'Terminos y condiciones', url: '/terminos', icon: 'information-circle' },
    { title: 'Aviso de Privacidad', url: '/aviso', icon: 'reader' }
  ];
  public labels = [''];
  constructor(private authService: AuthService) {}

  // La opción Administrar del menú solo aparece con sesión iniciada
  get sesionIniciada(): boolean {
    return this.authService.isLoggedIn();
  }
  
}
