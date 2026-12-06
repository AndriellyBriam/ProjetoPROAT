import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { VisualizarFloresPage } from './visualizar-flores.page';

const routes: Routes = [
  {
    path: '',
    component: VisualizarFloresPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class VisualizarFloresPageRoutingModule {}
