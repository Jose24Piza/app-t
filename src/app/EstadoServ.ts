import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EstadoServ {
  //private apiUrl = 'http://localhost:3000/estados';  // URL del servidor backend
  private apiUrl = 'https://app.triomphebienesraices.com.mx/estados';  // URL del servidor backend

  constructor(private http: HttpClient) { }

  obtenerEstados(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }
  agregarEstado(NEstado: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, NEstado);
  }
  eliminarEstado(estado: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${estado}`);
    
  }
}
