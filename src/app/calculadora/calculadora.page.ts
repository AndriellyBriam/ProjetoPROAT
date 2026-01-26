import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-calculadora',
  templateUrl: './calculadora.page.html',
  standalone: true,
  imports: [IonicModule, FormsModule]
})
export class CalculadoraPage {

  num1: number = 0;
  num2: number = 0;
  resultado: number = 0;

  somar() {
    this.resultado = this.num1 + this.num2;
  }

  subtrair() {
    this.resultado = this.num1 - this.num2;
  }

  multiplicar() {
    this.resultado = this.num1 * this.num2;
  }

  dividir() {
    if (this.num2 !== 0) {
      this.resultado = this.num1 / this.num2;
    } else {
      this.resultado = 0;
    }
  }

  limpar() {
    this.num1 = 0;
    this.num2 = 0;
    this.resultado = 0;
  }

}

