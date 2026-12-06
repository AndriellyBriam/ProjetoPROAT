import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PermicoesPageRoutingModule } from './permicoes-routing.module';

import { PermicoesPage } from './permicoes.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PermicoesPageRoutingModule
  ],
  declarations: [PermicoesPage]
})
export class PermicoesPageModule {}
