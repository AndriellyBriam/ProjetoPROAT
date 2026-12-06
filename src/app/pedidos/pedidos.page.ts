import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class PedidosPage implements OnInit {
  historicoPedidos: any[] = [];

  constructor(private authService: AuthService) {}

  ionViewWillEnter() {
    this.carregarHistorico();
  }

  ngOnInit() {
    this.carregarHistorico();
  }

  carregarHistorico() {
    const usuarioId = this.authService.getUsuarioId();
    this.authService.getHistoricoPedidos(usuarioId).subscribe({
      next: (res: any) => {
        if (res.sucesso) {
          this.historicoPedidos = res.dados;
        }
      },
      error: (err) => console.error('Erro ao carregar histórico de pedidos:', err)
    });
  }
}