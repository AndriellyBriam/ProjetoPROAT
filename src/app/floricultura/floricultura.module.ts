import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { FloriculturaPageRoutingModule } from './floricultura-routing.module';

import { FloriculturaPage } from './floricultura.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FloriculturaPageRoutingModule
  ],
  declarations: [FloriculturaPage]
})
export class FloriculturaPageModule {}
