import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { VisualizarFloresPageRoutingModule } from './visualizar-flores-routing.module';

import { VisualizarFloresPage } from './visualizar-flores.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    VisualizarFloresPageRoutingModule
  ],
  declarations: [VisualizarFloresPage]
})
export class VisualizarFloresPageModule {}
