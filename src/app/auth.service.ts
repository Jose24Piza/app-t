// auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { ROLES_INVENTARIO } from './utils/roles.util';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'authToken';
  private userKey = 'userData';
  // El backend ahora vive en MySQL (Sequelize) — login por email en vez de username,
  // rutas movidas de /api/users a /api/auth (ver server/routes/auth.js).
  private apiUrl = `${environment.apiUrl}/api/auth`;

  constructor(private http: HttpClient) { }

  // El backend solo deja registrar usuarios a un admin (POST /api/auth/register),
  // por eso lleva el Bearer token.
  register(user: { name: string, email: string, password: string, role: string, supervisorId: number | null }): Observable<any> {
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${this.getToken()}` });
    return this.http.post(`${this.apiUrl}/register`, user, { headers });
  }

  // Coordinadores activos, para elegir el supervisor de un asesor (solo admin)
  getCoordinadores(): Observable<{ id: number, name: string }[]> {
    const headers = new HttpHeaders({ 'Authorization': `Bearer ${this.getToken()}` });
    return this.http.get<{ id: number, name: string }[]>(`${this.apiUrl}/coordinadores`, { headers });
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }

  // ✅ Método para almacenar el token (si existe)
  storeToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
  }

  // ✅ Método para obtener el token
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // ✅ NUEVO: Almacenar datos del usuario
  storeUserData(userData: any) {
    localStorage.setItem(this.userKey, JSON.stringify(userData));
    localStorage.setItem('isLoggedIn', 'true');
  }

  // ✅ NUEVO: Obtener datos del usuario
  getUserData(): any {
    const data = localStorage.getItem(this.userKey);
    return data ? JSON.parse(data) : null;
  }

  // true si el usuario con sesión tiene alguno de estos roles
  hasRole(roles: string[]): boolean {
    return roles.includes(this.getUserData()?.role);
  }

  canManageProperties(): boolean {
    return this.hasRole(ROLES_INVENTARIO);
  }

  // ✅ Decodifica el payload de un JWT (base64url) sin verificar la firma
  // (la firma solo puede validarla el backend; esto solo nos sirve para leer 'exp')
  private decodeToken(token: string): any | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  }

  // ✅ true si el token no existe, está corrupto, o ya venció (claim 'exp')
  private isTokenExpired(token: string | null): boolean {
    if (!token) return true;
    const payload = this.decodeToken(token);
    // Si el token no trae 'exp' no podemos validarlo aquí; se deja pasar
    // y la caducidad la aplica el backend en cada request.
    if (!payload || !payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  }

  // ✅ Verifica sesión activa: requiere token presente, no vencido, y datos de usuario
  isLoggedIn(): boolean {
    const isLoggedInFlag = localStorage.getItem('isLoggedIn') === 'true';
    const hasUserData = !!localStorage.getItem(this.userKey);
    const token = this.getToken();

    if (!isLoggedInFlag || !hasUserData || !token) {
      return false;
    }

    if (this.isTokenExpired(token)) {
      // Token vencido: limpiar sesión para no dejar rastros inválidos
      this.logout();
      return false;
    }

    return true;
  }

  // ✅ Obtener nombre de usuario (el backend de MySQL usa "name", no "username")
  getUsername(): string | null {
    const userData = this.getUserData();
    return userData ? userData.name : null;
  }

  // ✅ MODIFICADO: Cerrar sesión eliminando todo
  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem('isLoggedIn');
    console.log('✅ Sesión cerrada correctamente');
  }
}