import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-floricultura',
  templateUrl: './floricultura.page.html',
  styleUrls: ['./floricultura.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HttpClientModule]
})
export class FloriculturaPage implements OnInit {
  listaFloriculturas: any[] = [];
  floriculturaId: number | null = null;
  floriculturaAtiva: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.carregarLista();
  }

  private ordenarPorNome() {
    this.listaFloriculturas.sort((a, b) => {
      const nomeA = a.nome || '';
      const nomeB = b.nome || '';
      return nomeA.localeCompare(nomeB, 'pt-BR', { sensitivity: 'base' });
    });
  }

carregarLista() {
  this.http.get<any>('http://localhost:3000/api/localizacoes').subscribe({
    next: (res) => {
      console.log('Resposta do servidor no Angular:', res);
      this.listaFloriculturas = res.dados ? res.dados : res;

      this.ordenarPorNome();
    },
    error: (err) => {
      console.error('Erro ao conectar com o backend:', err);
      alert('Não foi possível carregar as floriculturas. Verifique o servidor.');
    }
  });
}

  carregarDetalhes() {
    this.floriculturaAtiva = this.listaFloriculturas.find(f => f.id === this.floriculturaId);
  }

  salvarAlteracoes() {
    if (!this.floriculturaAtiva) return;

    this.http.put(`http://localhost:3000/api/localizacoes/${this.floriculturaId}`, this.floriculturaAtiva)
      .subscribe({
        next: () => {
            alert('Dados atualizados com sucesso!'),
            this.ordenarPorNome();
        },
        error: (err) => console.error('Erro ao salvar:', err)
      });
  }

  excluirFloricultura() {
    if (!this.floriculturaId) return;

    if (confirm('Atenção: Esta ação removerá a floricultura e todas as flores cadastradas nela. Confirmar?')) {
      this.http.delete(`http://localhost:3000/api/localizacoes/${this.floriculturaId}`)
        .subscribe({
          next: () => {
            alert('Floricultura e flores removidas com sucesso!');
            this.floriculturaId = null;
            this.floriculturaAtiva = null;
            this.carregarLista();
          },
          error: (err) => {
            console.error('Detalhe do erro:', err);
            alert('Erro ao excluir a floricultura.');
          }
        });
    }
  }
}