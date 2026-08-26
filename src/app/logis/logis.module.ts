import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LogisPageRoutingModule } from './logis-routing.module';

import { LogisPage } from './logis.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LogisPageRoutingModule
  ],
  declarations: [LogisPage]
})
export class LogisPageModule {}
