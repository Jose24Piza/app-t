import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { CamposPropiedadComponent } from './campos-propiedad/campos-propiedad.component';

// Campos de propiedad compartidos por Agregar y Editar
@NgModule({
  imports: [CommonModule, FormsModule, IonicModule],
  declarations: [CamposPropiedadComponent],
  exports: [CamposPropiedadComponent],
})
export class CamposPropiedadModule {}
