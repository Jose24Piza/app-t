import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../auth.service';
@Component({
  selector: 'app-regis',
  templateUrl: './regis.page.html',
  styleUrls: ['./regis.page.scss'],
})
export class RegisPage implements OnInit {
  username: string = "";
  password: string = "";
  confirmPassword: string = "";
  
  constructor(private authService: AuthService) {}
  
  register() {
    if (this.password !== this.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    const user = {
      username: this.username,
      password: this.password,
      confirmPassword: this.confirmPassword
    };

    this.authService.register(user).subscribe(response => {
      alert('Registration successful');
      // Redirect or handle success
    }, error => {
      alert('Registration failed');
      // Handle error
    });

  }
  ngOnInit() {
  }

}
