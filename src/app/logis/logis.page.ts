// logis.page.ts
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { LoadingController, AlertController } from '@ionic/angular';

@Component({
  selector: 'app-logis',
  templateUrl: './logis.page.html',
  styleUrls: ['./logis.page.scss'],
})
export class LogisPage implements OnInit {
  email: string = "";
  password: string = "";

  constructor(
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController,
    private alertController: AlertController
  ) {}

  async login() {
    if (!this.email || !this.password) {
      const alert = await this.alertController.create({
        header: 'Error',
        message: 'Por favor ingresa correo y contraseña',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Iniciando sesión...',
      spinner: 'crescent'
    });
    await loading.present();

    this.authService.login(this.email, this.password).subscribe({
      next: async (response: any) => {
        await loading.dismiss();
        console.log('Login successful', response);

        // ✅ Verificar que el login fue exitoso Y que llegó un token
        // (isLoggedIn() ahora exige un token válido, así que sin token
        // no hay sesión real aunque el backend reporte éxito)
        if (response && response.message === "Login successful" && response.token) {
          // ✅ Guardar datos del usuario
          const userData = {
            id: response.user.id,
            name: response.user.name,
            email: response.user.email,
            role: response.user.role,
            loggedIn: true,
            loginTime: new Date().toISOString()
          };

          // ✅ Guardar el token primero
          this.authService.storeToken(response.token);
          // ✅ Guardar en localStorage usando el AuthService
          this.authService.storeUserData(userData);

          console.log('✅ Usuario guardado:', userData);
          console.log('✅ isLoggedIn:', localStorage.getItem('isLoggedIn'));

          // Mostrar mensaje de éxito
          const successAlert = await this.alertController.create({
            header: '¡Bienvenido!',
            message: `Sesión iniciada como ${response.user.name}`,
            buttons: ['OK']
          });
          await successAlert.present();

          // ✅ Redirigir a administrar
          console.log('✅ Redirigiendo a /administrar');
          this.router.navigate(['/administrar']).then(success => {
            console.log('✅ Navegación exitosa:', success);
          }).catch(error => {
            console.error('❌ Error en navegación:', error);
          });
        } else {
          const credencialesInvalidas = !response || response.message !== "Login successful";
          const alert = await this.alertController.create({
            header: 'Error',
            message: credencialesInvalidas
              ? 'Credenciales incorrectas'
              : 'No se pudo iniciar sesión: el servidor no devolvió un token de acceso.',
            buttons: ['OK']
          });
          await alert.present();
        }
      },
      error: async (error) => {
        await loading.dismiss();
        console.error('Login failed', error);
        
        const alert = await this.alertController.create({
          header: 'Error',
          message: 'Correo o contraseña incorrectos',
          buttons: ['OK']
        });
        await alert.present();
      }
    });
  }

  ngOnInit() {}
}