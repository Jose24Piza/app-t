import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MensajeServ {

  //private apiUrl = 'http://localhost:3000/mensajes';  // URL del servidor backend
  private apiUrl = 'https://app.triomphebienesraices.com.mx/mensajes';  // URL del servidor backend

  constructor(private http: HttpClient) { }

  enviarMensaje(mensaje: any) {
    return this.http.post(this.apiUrl, mensaje);
  }

}
