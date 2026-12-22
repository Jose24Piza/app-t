import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CamposPropiedadModule } from '../compartido/campos-propiedad.module';
import { AgregarPageRoutingModule } from './agregar-routing.module';

import { AgregarPage } from './agregar.page';

import { ReactiveFormsModule } from '@angular/forms';
@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CamposPropiedadModule,
    ReactiveFormsModule,
    AgregarPageRoutingModule,
    
  ],
  declarations: [AgregarPage]
})
export class AgregarPageModule {}
