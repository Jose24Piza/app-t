import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../auth.service';
import { ROLES_DISPONIBLES } from '../utils/roles.util';
@Component({
  selector: 'app-regis',
  templateUrl: './regis.page.html',
  styleUrls: ['./regis.page.scss'],
})
export class RegisPage implements OnInit {
  name: string = "";
  email: string = "";
  password: string = "";
  confirmPassword: string = "";
  role: string = "";
  rolesDisponibles = ROLES_DISPONIBLES;
  // Solo para asesores: coordinador que lo supervisa (opcional)
  supervisorId: number | null = null;
  coordinadores: { id: number, name: string }[] = [];

  constructor(private authService: AuthService, private router: Router) {}

  // En cada entrada, para incluir coordinadores recién registrados
  ionViewWillEnter() {
    this.authService.getCoordinadores().subscribe({
      next: (lista) => this.coordinadores = lista,
      error: () => this.coordinadores = []
    });
  }

  register() {
    if (!this.role) {
      alert('Selecciona el rol del usuario');
      return;
    }
    if (this.password !== this.confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }
    if (this.password.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres');
      return;
    }

    const user = {
      name: this.name,
      email: this.email,
      password: this.password,
      role: this.role,
      supervisorId: this.role === 'asesor_ventas' ? this.supervisorId : null
    };

    this.authService.register(user).subscribe({
      next: (response: any) => {
        alert('Usuario registrado correctamente');
        this.router.navigateByUrl('/administrar');
      },
      error: (error) => {
        const mensaje = error?.error?.error || error?.error?.errors?.join(', ') || 'No se pudo registrar el usuario';
        alert(mensaje);
      }
    });
  }

  ngOnInit() {
  }

}
