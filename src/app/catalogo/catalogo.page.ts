import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class CatalogoPage implements OnInit {

  floriculturas: any[] = [];
  todasAsFlores: any[] = [];
  floresFiltradas: any[] = [];

  floriculturaFiltroId: number | null = null;
  termoBusca: string = '';

  constructor(
    private authService: AuthService,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit() {
    this.carregarFloriculturas();
    this.carregarTodasAsFlores();
  }

  irParaCarrinho() {
    this.router.navigate(['/carrinho']);
  }

  carregarFloriculturas() {
    this.authService.getFloriculturas().subscribe({
      next: (resposta: any) => {
        const dados = resposta.dados || [];
        this.floriculturas = dados.sort((a: any, b: any) =>
          a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })
        );
      },
      error: (erro: any) => console.error('Erro ao carregar floriculturas:', erro)
    });
  }

  carregarTodasAsFlores() {
    this.authService.getFloriculturas().subscribe({
      next: (resposta: any) => {
        const unidades = resposta.dados || [];
        this.todasAsFlores = [];

        unidades.forEach((unidade: any) => {
          this.authService.getFloresPorFloricultura(unidade.id).subscribe({
            next: (resFlores: any) => {
              const floresComUnidade = (resFlores.dados || []).map((f: any) => ({
                ...f,
                floricultura_id: unidade.id
              }));
              
              this.todasAsFlores = [...this.todasAsFlores, ...floresComUnidade];
              this.filtrarFlores();
            }
          });
        });
      },
      error: (erro: any) => console.error('Erro ao carregar catálogo:', erro)
    });
  }

  onFiltroFloriculturaChange() {
    this.filtrarFlores();
  }

  filtrarFlores() {
    let resultado = [...this.todasAsFlores];

    if (this.floriculturaFiltroId) {
      resultado = resultado.filter(f => f.floricultura_id === this.floriculturaFiltroId);
    }

    if (this.termoBusca.trim() !== '') {
      const busca = this.termoBusca.toLowerCase().trim();
      resultado = resultado.filter(f => 
        (f.nome && f.nome.toLowerCase().includes(busca)) ||
        (f.cor && f.cor.toLowerCase().includes(busca))
      );
    }

    this.floresFiltradas = resultado;
  }

  getNomeFloricultura(floriculturaId: number): string {
    const floricultura = this.floriculturas.find(f => f.id === floriculturaId);
    return floricultura ? floricultura.nome : 'Unidade';
  }

  async adicionarAoCarrinho(flor: any) {
    if (flor.estoque <= 0) {
      this.exibirToast('Flor fora de estoque no momento.', 'warning');
      return;
    }

    const usuarioId = this.authService.getUsuarioId();

    // Envia o item para o banco via API
    this.authService.atualizarItemCarrinho(usuarioId, flor.id, 1, flor.preco).subscribe({
      next: async (res: any) => {
        if (res.sucesso) {
          await this.exibirToast(`${flor.nome} adicionada ao carrinho!`, 'success');
        }
      },
      error: async (err) => {
        console.error('Erro ao adicionar ao carrinho:', err);
        await this.exibirToast('Erro ao adicionar item ao carrinho.', 'danger');
      }
    });
  }

  private async exibirToast(mensagem: string, cor: 'success' | 'warning' | 'danger') {
    const toast = await this.toastCtrl.create({
      message: mensagem,
      duration: 2000,
      color: cor,
      position: 'bottom'
    });
    toast.present();
  }
}