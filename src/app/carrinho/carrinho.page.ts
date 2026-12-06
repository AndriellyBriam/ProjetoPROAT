import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, LoadingController, AlertController } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-carrinho',
  templateUrl: './carrinho.page.html',
  styleUrls: ['./carrinho.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class CarrinhoPage implements OnInit {
  pedidoId: number | null = null;
  itens: any[] = [];

  // Variáveis do Frete e Localização
  cep: string = '';
  valorFrete: number | null = null;
  prazoEntrega: number | null = null;
  enderecoFrete: string = '';
  calculandoFrete: boolean = false;
  
  coordenadas: { latitude: number; longitude: number } | null = null;

  constructor(
    private authService: AuthService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private router: Router,
    private http: HttpClient
  ) {}

  ionViewWillEnter() {
    this.carregarCarrinho();
  }

  ngOnInit() {
    this.carregarCarrinho();
  }

  carregarCarrinho() {
    const usuarioId = this.authService.getUsuarioId();

    if (!usuarioId) {
      console.error('Usuário não está autenticado!');
      this.itens = [];
      this.pedidoId = null;
      return;
    }

    this.authService.getCarrinho(usuarioId).subscribe({
      next: (res: any) => {
        if (res.sucesso && res.dados) {
          this.pedidoId = res.dados.id;
          this.itens = res.dados.itens || [];
        } else {
          this.itens = [];
          this.pedidoId = null;
        }
      },
      error: (err) => {
        console.error('Erro ao carregar carrinho:', err);
        this.itens = [];
        this.pedidoId = null;
      }
    });
  }

  // --- Auxiliar para Imagens ---
  getUrlImagem(caminho: string | undefined): string {
    if (!caminho) return 'assets/shapes.svg';
    if (caminho.startsWith('http')) return caminho;
    return `http://localhost:3000${caminho.startsWith('/') ? '' : '/'}${caminho}`;
  }

  // --- Localização Nativa do Navegador ---
  async obterLocalizacaoAtual() {
    if (!navigator.geolocation) {
      this.exibirToast('Geolocalização não é suportada pelo seu navegador.', 'danger');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Obtendo sua localização...',
      spinner: 'crescent'
    });
    await loading.present();

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        this.coordenadas = { latitude: lat, longitude: lng };

        const urlGeo = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
        
        this.http.get(urlGeo).subscribe({
          next: (geoRes: any) => {
            loading.dismiss();

            if (geoRes && geoRes.address) {
              const addr = geoRes.address;
              const cepEncontrado = addr.postcode ? addr.postcode.replace(/\D/g, '') : '';
              
              if (cepEncontrado && cepEncontrado.length === 8) {
                this.cep = cepEncontrado;
                this.calcularFrete();
              } else {
                const rua = addr.road || addr.suburb || '';
                const cidade = addr.city || addr.town || addr.village || '';
                const estado = addr.state || '';
                
                this.enderecoFrete = `${rua ? rua + ', ' : ''}${cidade}/${estado}`;
                this.valorFrete = 15.00;
                this.prazoEntrega = 3;
                this.exibirToast('Localização obtida com sucesso!', 'success');
              }
            } else {
              this.exibirToast('Não foi possível converter a localização em endereço.', 'warning');
            }
          },
          error: (err) => {
            loading.dismiss();
            console.error('Erro no Reverse Geocoding:', err);
            this.exibirToast('Erro ao identificar o endereço da localização.', 'danger');
          }
        });
      },
      (error) => {
        loading.dismiss();
        console.error('Erro de GPS:', error);
        this.exibirToast('Permissão de localização negada ou indisponível.', 'danger');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }

  // --- Cálculo de Frete por CEP ---
  calcularFrete() {
    const cepLimpo = this.cep ? this.cep.replace(/\D/g, '') : '';

    if (cepLimpo.length !== 8) {
      this.exibirToast('Por favor, digite um CEP válido com 8 dígitos.', 'warning');
      return;
    }

    this.calculandoFrete = true;

    this.http.get(`https://viacep.com.br/ws/${cepLimpo}/json/`).subscribe({
      next: (dados: any) => {
        this.calculandoFrete = false;

        if (dados.erro) {
          this.exibirToast('CEP não encontrado.', 'danger');
          this.valorFrete = null;
          this.prazoEntrega = null;
          this.enderecoFrete = '';
          return;
        }

        this.enderecoFrete = `${dados.logradouro ? dados.logradouro + ', ' : ''}${dados.bairro ? dados.bairro + ' - ' : ''}${dados.localidade}/${dados.uf}`;
        this.valorFrete = 15.00;
        this.prazoEntrega = 3;

        this.exibirToast('Frete calculated com sucesso!', 'success');
      },
      error: (err) => {
        this.calculandoFrete = false;
        console.error('Erro ao buscar CEP:', err);
        this.exibirToast('Erro ao consultar o CEP.', 'danger');
      }
    });
  }

  // --- Controles de Quantidade e Remoção ---

  aumentarQuantidade(item: any) {
    const usuarioId = this.authService.getUsuarioId();
    if (!usuarioId) return;

    const qtdAtual = Number(item.quantidade) || 0;
    const novaQtd = qtdAtual + 1;

    const florId = Number(item.flor?.id || item.flor_id);
    const precoUnitario = Number(item.flor?.preco || 0);

    if (!florId) return;

    item.quantidade = novaQtd;

    this.authService.atualizarItemCarrinho(usuarioId, florId, novaQtd, precoUnitario).subscribe({
      next: () => this.carregarCarrinho(),
      error: (err) => {
        console.error('Erro ao aumentar quantidade:', err);
        this.carregarCarrinho();
      }
    });
  }

  diminuirQuantidade(item: any) {
    const qtdAtual = Number(item.quantidade) || 0;

    if (qtdAtual <= 1) {
      this.confirmarRemocao(item);
      return;
    }

    const usuarioId = this.authService.getUsuarioId();
    if (!usuarioId) return;

    const novaQtd = Math.max(1, qtdAtual - 1);
    const florId = Number(item.flor?.id || item.flor_id);
    const precoUnitario = Number(item.flor?.preco || 0);

    if (!florId) return;

    item.quantidade = novaQtd;

    this.authService.atualizarItemCarrinho(usuarioId, florId, novaQtd, precoUnitario).subscribe({
      next: () => this.carregarCarrinho(),
      error: (err) => {
        console.error('Erro ao diminuir quantidade:', err);
        this.carregarCarrinho();
      }
    });
  }

  async confirmarRemocao(item: any) {
    const florId = Number(item.flor?.id || item.flor_id);
    const nomeFlor = item.flor?.nome || 'este item';

    const alert = await this.alertCtrl.create({
      header: 'Remover do carrinho',
      message: `Deseja remover "${nomeFlor}" do seu carrinho?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Remover',
          role: 'destructive',
          handler: () => {
            this.removerItem(florId);
          }
        }
      ]
    });

    await alert.present();
  }

  removerItem(florId: number) {
    const usuarioId = this.authService.getUsuarioId();
    if (!usuarioId || !florId) return;

    this.authService.atualizarItemCarrinho(usuarioId, florId, 0, 0).subscribe({
      next: () => {
        this.exibirToast('Item removido do carrinho.', 'warning');
        this.carregarCarrinho();
      },
      error: (err) => console.error('Erro ao remover item:', err)
    });
  }

  // --- Totais ---

  calcularSubtotal(): number {
    return this.itens.reduce((acc, item) => {
      const qtd = Number(item.quantidade) || 0;
      const preco = Number(item.flor?.preco) || 0;
      return acc + (qtd * preco);
    }, 0);
  }

  calcularTotalGeral(): number {
    return this.calcularSubtotal() + (this.valorFrete || 0);
  }

  finalizarPedido() {
    if (!this.pedidoId || this.itens.length === 0) {
      this.exibirToast('Seu carrinho está vazio!', 'warning');
      return;
    }

    if (this.valorFrete === null) {
      this.exibirToast('Por favor, informe a localização ou CEP para o frete.', 'warning');
      return;
    }

    const totalComFrete = this.calcularTotalGeral();

    this.authService.finalizarPedido(this.pedidoId, totalComFrete).subscribe({
      next: (res: any) => {
        if (res.sucesso) {
          this.exibirToast('Pedido finalizado com sucesso!', 'success');
          this.router.navigate(['/pedidos']);
        }
      },
      error: (err) => console.error('Erro ao finalizar pedido:', err)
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