import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { LayoutModule } from '../compartido/layout.module';

import { DudasPageRoutingModule } from './dudas-routing.module';

import { DudasPage } from './dudas.page';

@NgModule({
  imports: [
    CommonModule,
    LayoutModule,
    FormsModule,
    IonicModule,
    DudasPageRoutingModule
  ],
  declarations: [DudasPage]
})
export class DudasPageModule {}
