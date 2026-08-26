import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LogisPage } from './logis.page';

const routes: Routes = [
  {
    path: '',
    component: LogisPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LogisPageRoutingModule {}
