import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { LayoutModule } from '../compartido/layout.module';

import { AvisoPageRoutingModule } from './aviso-routing.module';

import { AvisoPage } from './aviso.page';

@NgModule({
  imports: [
    CommonModule,
    LayoutModule,
    FormsModule,
    IonicModule,
    AvisoPageRoutingModule
  ],
  declarations: [AvisoPage]
})
export class AvisoPageModule {}
