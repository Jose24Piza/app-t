import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CiuServ {

  //private apiUrl = 'http://localhost:3000/ciudades';  // URL del servidor backend
  private apiUrl = 'https://app.triomphebienesraices.com.mx/ciudades'; // URL del servidor backend

  constructor(private http: HttpClient) { }

  obtenerCiudades(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  agregarCiudad(Nciudad: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, Nciudad);
  }
  eliminarCiudad(ciudad: string, estado: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${ciudad}/${estado}`);
    
  }
}
 