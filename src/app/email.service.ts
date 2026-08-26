import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class EmailService{
    //private apiUrl = 'http://localhost:3000/send-email';  // URL del servidor backend
    private apiUrl = 'https://app.triomphebienesraices.com.mx/send-email';  // URL del servidor backend


    constructor(private http: HttpClient) { }
    sendEmail(formData: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, formData);
      }
}