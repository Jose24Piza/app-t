import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { FichaTecnicaPageRoutingModule } from './ficha-tecnica-routing.module';

import { FichaTecnicaPage } from './ficha-tecnica.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FichaTecnicaPageRoutingModule
  ],
  declarations: [FichaTecnicaPage]
})
export class FichaTecnicaPageModule {}
