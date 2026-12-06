import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-flores',
  templateUrl: './flores.page.html',
  styleUrls: ['./flores.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class FloresPage implements OnInit {

  floriculturas: any[] = [];
  floriculturaSelecionadaId: number | null = null;
  floresDoEstoque: any[] = [];

  nome: string = '';
  cor: string = '';
  preco: number = 0;
  estoque: number = 0;
  imagemSelecionada: File | null = null;

  // Controla se edita uma flor existente (guarda o id) ou cadastra uma nova (null)
  florEmEdicaoId: number | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.carregarFloriculturas();
  }

  private ordenarPorNome(array: any[]) {
    array.sort((a, b) => {
      const nomeA = a.nome || '';
      const nomeB = b.nome || '';
      return nomeA.localeCompare(nomeB, 'pt-BR', { sensitivity: 'base' });
    });
  }

  carregarFloriculturas() {
    this.authService.getFloriculturas().subscribe({
      next: (resposta: any) => {
        this.floriculturas = resposta.dados || [];
        this.ordenarPorNome(this.floriculturas);
      },
      error: (erro: any) => {
        console.error('Erro ao carregar floriculturas:', erro);
      }
    });
  }

  aoMudarFloricultura() {
    if (this.floriculturaSelecionadaId) {
      this.carregarFlores();
    }
  }

  carregarFlores() {
    if (!this.floriculturaSelecionadaId) {
      return;
    }
    this.authService.getFloresPorFloricultura(this.floriculturaSelecionadaId).subscribe({
      next: (resposta: any) => {
        this.floresDoEstoque = resposta.dados || [];
        this.ordenarPorNome(this.floresDoEstoque);
      },
      error: (erro: any) => {
        console.error('Erro ao carregar estoque:', erro);
      }
    });
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.imagemSelecionada = event.target.files[0];
    }
  }

  salvarFlor() {
    if (!this.floriculturaSelecionadaId) {
      alert('Selecione uma floricultura primeiro!');
      return;
    }

    if (!this.nome.trim()) {
      alert('O nome da flor é obrigatório!');
      return;
    }

    // Criação do FormData para enviar campos simples + arquivo via multipart/form-data
    const formData = new FormData();
    formData.append('floricultura_id', String(this.floriculturaSelecionadaId));
    formData.append('nome', this.nome);
    formData.append('cor', this.cor);
    formData.append('preco', String(this.preco));
    formData.append('estoque', String(this.estoque));

    if (this.imagemSelecionada) {
      formData.append('imagem', this.imagemSelecionada, this.imagemSelecionada.name);
    }

    if (this.florEmEdicaoId) {
      // Modo edição: atualiza a flor existente
      this.authService.editarFlor(this.florEmEdicaoId, formData).subscribe({
        next: () => {
          alert('Flor atualizada com sucesso!');
          this.limparFormulario();
          this.carregarFlores();
        },
        error: (erro: any) => {
          console.error('Erro ao editar flor:', erro);
          alert('Erro ao editar a flor.');
        }
      });
    } else {
      // Modo cadastro: cria uma flor nova
      this.authService.cadastrarFlor(formData).subscribe({
        next: () => {
          alert('Flor cadastrada e associada com sucesso!');
          this.limparFormulario();
          this.carregarFlores();
        },
        error: (erro: any) => {
          console.error('Erro ao salvar flor:', erro);
          alert('Erro ao salvar a flor.');
        }
      });
    }
  }

  editarFlor(flor: any) {
    // Preenche o formulário com os dados da flor selecionada e entra em modo edição
    this.florEmEdicaoId = flor.id;
    this.nome = flor.nome;
    this.cor = flor.cor;
    this.preco = flor.preco;
    this.estoque = flor.estoque;
    this.imagemSelecionada = null;
  }

  excluirFlor(flor: any) {
    const confirmar = confirm(`Tem certeza que deseja excluir "${flor.nome}"?`);
    if (!confirmar) return;

    this.authService.excluirFlor(flor.id).subscribe({
      next: () => {
        this.carregarFlores();
      },
      error: (erro: any) => {
        console.error('Erro ao excluir flor:', erro);
        alert('Erro ao excluir a flor.');
      }
    });
  }

  cancelarEdicao() {
    this.limparFormulario();
  }

  limparFormulario() {
    this.florEmEdicaoId = null;
    this.nome = '';
    this.cor = '';
    this.preco = 0;
    this.estoque = 0;
    this.imagemSelecionada = null;
  }
}