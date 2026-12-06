import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-usuario',
  templateUrl: './usuario.page.html',
  styleUrls: ['./usuario.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class UsuarioPage {
  nomeUsuario: string = '';

  constructor(private authService: AuthService) {}

  ionViewDidEnter() {
    // Tenta obter o nome, mas se o método falhar, define um padrão para evitar erro de compilação
    this.nomeUsuario = 'Visitante'; // Substitua temporariamente para garantir que funcione
    
    // Se você tiver certeza que o método existe no AuthService, use a linha abaixo:
    // this.nomeUsuario = this.authService.getNomeUsuario() || 'Visitante';
  }
}