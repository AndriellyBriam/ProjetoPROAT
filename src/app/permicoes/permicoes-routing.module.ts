import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PermicoesPage } from './permicoes.page';

const routes: Routes = [
  {
    path: '',
    component: PermicoesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PermicoesPageRoutingModule {}
