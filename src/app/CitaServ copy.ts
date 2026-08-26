import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CitaServ {

  //private apiUrl = 'http://localhost:3000/citas';  // URL del servidor backend
  private apiUrl = 'https://app.triomphebienesraices.com.mx/citas'; // URL del servidor backend

  constructor(private http: HttpClient) { }

  agemdarCita(cita: any) {
    return this.http.post(this.apiUrl, cita);
  }

}
