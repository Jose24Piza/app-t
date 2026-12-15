import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { LayoutModule } from '../compartido/layout.module';

import { TerminosPageRoutingModule } from './terminos-routing.module';

import { TerminosPage } from './terminos.page';

@NgModule({
  imports: [
    CommonModule,
    LayoutModule,
    FormsModule,
    IonicModule,
    TerminosPageRoutingModule
  ],
  declarations: [TerminosPage]
})
export class TerminosPageModule {}
