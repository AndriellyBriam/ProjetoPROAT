import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-tela1',
  templateUrl: './tela1.page.html',
  imports: [IonicModule, CommonModule, FormsModule],
})
export class Tela1Page {

  nome: string = '';

  limpar() {
    this.nome = '';
  }

}
