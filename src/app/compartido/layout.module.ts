import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { SiteHeaderComponent } from './site-header/site-header.component';
import { SiteFooterComponent } from './site-footer/site-footer.component';

// Header y footer comunes de las páginas públicas
@NgModule({
  imports: [CommonModule, RouterModule, IonicModule],
  declarations: [SiteHeaderComponent, SiteFooterComponent],
  exports: [SiteHeaderComponent, SiteFooterComponent],
})
export class LayoutModule {}
