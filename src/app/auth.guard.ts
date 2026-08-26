// auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService, 
    private router: Router
  ) {}

  canActivate(): boolean {
    // ✅ Cambiar de getToken() a isLoggedIn()
    if (this.authService.isLoggedIn()) {
      console.log('✅ AuthGuard: Acceso permitido');
      return true;
    } else {
      console.log('❌ AuthGuard: Acceso denegado, redirigiendo a login');
      this.router.navigate(['/logis']); // Cambia a '/logis' en lugar de '/inicio'
      return false;
    }
  }
}