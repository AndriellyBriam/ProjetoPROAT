import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { MapaUsuarioPage } from './mapa-usuario.page';

const routes: Routes = [
  {
    path: '',
    component: MapaUsuarioPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class MapaUsuarioPageRoutingModule {}
