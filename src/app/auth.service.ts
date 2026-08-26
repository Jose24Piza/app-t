// auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenKey = 'authToken';
  private userKey = 'userData';
  private apiUrl = 'https://app.triomphebienesraices.com.mx/api/users';

  constructor(private http: HttpClient) { }

  register(user: { username: string, password: string, confirmPassword: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, user);
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { username, password });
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

  // ✅ NUEVO: Verificar si está logueado (sin depender del token)
  isLoggedIn(): boolean {
    // Verifica que exista isLoggedIn y userData
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const hasUserData = !!localStorage.getItem(this.userKey);
    const hasToken = !!localStorage.getItem(this.tokenKey);
    
    // Puedes usar cualquiera de estas opciones:
    // Opción 1: Solo con userData (recomendado si no usas token)
    // return isLoggedIn && hasUserData;
    
    // Opción 2: Con token O userData (más flexible)
    return isLoggedIn && (hasUserData || hasToken);
  }

  // ✅ NUEVO: Obtener nombre de usuario
  getUsername(): string | null {
    const userData = this.getUserData();
    return userData ? userData.username : null;
  }

  // ✅ MODIFICADO: Cerrar sesión eliminando todo
  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem('isLoggedIn');
    console.log('✅ Sesión cerrada correctamente');
  }
}