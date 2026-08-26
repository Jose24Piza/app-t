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
  username: string = "";
  password: string = "";

  constructor(
    private authService: AuthService,
    private router: Router,
    private loadingController: LoadingController,
    private alertController: AlertController
  ) {}

  async login() {
    if (!this.username || !this.password) {
      const alert = await this.alertController.create({
        header: 'Error',
        message: 'Por favor ingresa usuario y contraseña',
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

    this.authService.login(this.username, this.password).subscribe({
      next: async (response: any) => {
        await loading.dismiss();
        console.log('Login successful', response);

        // ✅ Verificar que el login fue exitoso
        if (response && response.message === "Login successful") {
          // ✅ Guardar datos del usuario
          const userData = {
            id: response.user.id,
            username: response.user.username,
            loggedIn: true,
            loginTime: new Date().toISOString()
          };

          // ✅ Guardar en localStorage usando el AuthService
          this.authService.storeUserData(userData);
          
          // ✅ Si hay token, guardarlo también (para compatibilidad)
          if (response.token) {
            this.authService.storeToken(response.token);
          }

          console.log('✅ Usuario guardado:', userData);
          console.log('✅ isLoggedIn:', localStorage.getItem('isLoggedIn'));

          // Mostrar mensaje de éxito
          const successAlert = await this.alertController.create({
            header: '¡Bienvenido!',
            message: `Sesión iniciada como ${response.user.username}`,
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
          const alert = await this.alertController.create({
            header: 'Error',
            message: 'Credenciales incorrectas',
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
          message: 'Usuario o contraseña incorrectos',
          buttons: ['OK']
        });
        await alert.present();
      }
    });
  }

  ngOnInit() {}
}