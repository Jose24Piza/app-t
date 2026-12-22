import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ServicioBackendService {

  // Backend en MySQL (Sequelize) — antes /propiedades (Mongo), ahora /api/properties.
  // El identificador público sigue siendo el mismo concepto que antes ("clave"), solo
  // que en el nuevo esquema el campo se llama "code".
  private apiUrl = `${environment.apiUrl}/api/properties`;

  constructor(private http: HttpClient, private authService: AuthService) { }

///token
private getHeaders() {
  const token = this.authService.getToken();
  return new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
}

  // Lecturas: públicas (catálogo/ficha técnica no requieren sesión).
  // params opcionales: city/type/category/businessLine/status/search (ver
  // server/controllers/propertyController.js -> getProperties).
  obtenerPropiedades(params?: { [key: string]: string }): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  // Igual que obtenerPropiedades, pero enviando el token: el backend (ver
  // attachUserIfPresent) reconoce al staff logueado y deja de forzar
  // status="disponible", así "administrar" puede ver también apartadas/vendidas.
  obtenerPropiedadesAdmin(params?: { [key: string]: string }): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, { params, headers: this.getHeaders() });
  }

  obtenerPropiedad(clave: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${clave}`);
  }

  // Igual que obtenerPropiedad, pero con el token: el backend solo manda al personal
  // con sesión los planos y los campos internos (adeudos, datos catastrales, "mostrar
  // al público"…) y deja ver propiedades que no están disponibles. Lo usan Editar y
  // la ficha técnica.
  obtenerPropiedadAdmin(clave: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${clave}`, { headers: this.getHeaders() });
  }

  // Escrituras: solo se llaman desde rutas protegidas por AuthGuard,
  // van con el token para que el backend también las valide.
  agregarPropiedad(propiedad: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, propiedad, { headers: this.getHeaders() });
  }
  actualizarPropiedad(propiedad: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${propiedad.code}`, propiedad, { headers: this.getHeaders() });
  }
  eliminarPropiedad(clave: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${clave}`, { headers: this.getHeaders() });
  }

  // ============================================================
  // IMÁGENES — ahora viven en su propia tabla (Cloudinary), asociadas a una
  // propiedad ya creada. La propiedad debe existir antes de poder subirle imágenes
  // (a diferencia de antes, que se subían sueltas a /upload sin dueño todavía).
  // ============================================================

  // files: uno o varios File (input type="file" multiple), campo de formulario "images"
  subirImagenes(clave: string, files: File[]): Observable<any> {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file, file.name));
    return this.http.post<any>(`${this.apiUrl}/${clave}/images`, formData, { headers: this.getHeaders() });
  }

  eliminarImagen(clave: string, imageId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${clave}/images/${imageId}`, { headers: this.getHeaders() });
  }

  marcarImagenPortada(clave: string, imageId: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${clave}/images/${imageId}/cover`, {}, { headers: this.getHeaders() });
  }

  reordenarImagenes(clave: string, imageIds: number[]): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${clave}/images/reorder`, { imageIds }, { headers: this.getHeaders() });
  }

  // ============================================
  // PLANOS Y DISTRIBUCIÓN (tabla "property_plans", Cloudinary) — mismo esquema que
  // las fotos: la propiedad debe existir y cada plano se sube/borra al instante.
  // files: uno o varios File, campo de formulario "plans"
  // ============================================
  subirPlanos(clave: string, files: File[]): Observable<any> {
    const formData = new FormData();
    files.forEach(file => formData.append('plans', file, file.name));
    return this.http.post<any>(`${this.apiUrl}/${clave}/plans`, formData, { headers: this.getHeaders() });
  }

  eliminarPlano(clave: string, planId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${clave}/plans/${planId}`, { headers: this.getHeaders() });
  }

  // ============================================================
  // LEADS — guarda los contactos del sitio en la tabla "leads" compartida
  // con el CRM (otro proyecto conectado a la misma base de datos). Pública,
  // igual que el envío por WhatsApp que ya existía.
  // ============================================================
  crearLead(datos: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/api/leads`, datos);
  }
}
