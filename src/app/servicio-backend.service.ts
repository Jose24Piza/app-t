import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
@Injectable({
  providedIn: 'root'
})
export class ServicioBackendService {

  //private apiUrl = 'http://localhost:3000/propiedades';  // URL del servidor backend
  private apiUrl = 'https://app.triomphebienesraices.com.mx/propiedades';  // URL del servidor backend

  constructor(private http: HttpClient, private authService: AuthService) { }

///token
private getHeaders() {
  const token = this.authService.getToken();
  return new HttpHeaders({
    'Authorization': `Bearer ${token}`
  });
}

  obtenerPropiedades(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }


  obtenerPropiedad(clave: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${clave}`);
  }
  actualizarPropiedad(propiedad: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${propiedad.clave}`, propiedad);
  }
  eliminarPropiedad(clave: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${clave}`);
  }
  agregarPropiedad(propiedad: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, propiedad);
  }
  eliminarImagen(imagenPath: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${encodeURIComponent(imagenPath)}`);
  }
  borrarImagen(clave: string, imagen: string): Observable<any> {
    return this.http.delete(`/api/properties/${clave}/images/${imagen}`);
  }

}
