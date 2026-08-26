import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-dudas',
  templateUrl: 'dudas.page.html',
  styleUrls: ['dudas.page.scss'],
})
export class DudasPage {

  showParagraph: { [key: string]: any } = {
    question1: false,
    question2: false
  };

  constructor(    private router: Router,
  ) {}

  toggleParagraph(p: string) {
    this.showParagraph[p] = !this.showParagraph[p];
  }

  Administrar() {//mueve a pestaña para agendar iniciar sesion-administrar
    this.router.navigateByUrl("/logis");
  }

}
