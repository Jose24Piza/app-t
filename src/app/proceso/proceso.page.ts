import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-proceso',
  templateUrl: './proceso.page.html',
  styleUrls: ['./proceso.page.scss'],
})
export class ProcesoPage implements OnInit {

  constructor(private router: Router ) { }

  ngOnInit() {
  }

  Contacto(){
    this.router.navigateByUrl("/contacto")
  }
}
