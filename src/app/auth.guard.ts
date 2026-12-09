// auth.guard.ts
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService, 
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    // ✅ Cambiar de getToken() a isLoggedIn()
    if (this.authService.isLoggedIn()) {
      // Rutas con data.roles: con sesión pero sin permiso, regresa a Administrar
      const roles: string[] | undefined = route.data['roles'];
      if (roles && !this.authService.hasRole(roles)) {
        return this.router.parseUrl('/administrar');
      }
      console.log('✅ AuthGuard: Acceso permitido');
      return true;
    } else {
      console.log('❌ AuthGuard: Acceso denegado, redirigiendo a login');
      this.router.navigate(['/logis']); // Cambia a '/logis' en lugar de '/inicio'
      return false;
    }
  }
}