import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MapaUsuarioPageRoutingModule } from './mapa-usuario-routing.module';

import { MapaUsuarioPage } from './mapa-usuario.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MapaUsuarioPageRoutingModule
  ],
  declarations: [MapaUsuarioPage]
})
export class MapaUsuarioPageModule {}
