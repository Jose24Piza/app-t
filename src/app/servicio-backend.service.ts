import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ServicioBackendService {

  private apiUrl = `${environment.apiUrl}/propiedades`;

  constructor(private http: HttpClient, private authService: AuthService) { }

///token
private getHeaders() {
  const token = this.authService.getToken();
  return new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
}

  // Lecturas: públicas (catálogo/ficha técnica no requieren sesión)
  obtenerPropiedades(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  obtenerPropiedad(clave: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${clave}`);
  }

  // Escrituras: solo se llaman desde rutas protegidas por AuthGuard,
  // van con el token para que el backend también las valide.
  actualizarPropiedad(propiedad: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${propiedad.clave}`, propiedad, { headers: this.getHeaders() });
  }
  eliminarPropiedad(clave: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${clave}`, { headers: this.getHeaders() });
  }
  agregarPropiedad(propiedad: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, propiedad, { headers: this.getHeaders() });
  }
  eliminarImagen(imagenPath: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${encodeURIComponent(imagenPath)}`, { headers: this.getHeaders() });
  }
  borrarImagen(clave: string, imagen: string): Observable<any> {
    return this.http.delete(`/api/properties/${clave}/images/${imagen}`, { headers: this.getHeaders() });
  }

}
