import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular'; 
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-permicoes',
  templateUrl: './permicoes.page.html',
  styleUrls: ['./permicoes.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HttpClientModule] 
})
export class PermicoesPage implements OnInit {

  usuarios: any[] = [];
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.carregarUsuarios();
  }

  get admins() {
    return this.usuarios.filter(u => u.role === 'admin' || u.role === 'administrador');
  }
    
  get usuariosPendentes() {
      return this.usuarios.filter(u => u.status === 'pendente');
  }

  get usuariosComuns() {
    return this.usuarios.filter(u => (u.role !== 'admin' && u.role !== 'administrador') && u.status !== 'pendente');
  }


  aceitarUsuario(usuario: any) {
    this.alterarStatus(usuario, 'aprovado');
  }

  recusarUsuario(usuario: any) {
    this.alterarStatus(usuario, 'recusado');
  }

  excluirUsuario(usuario: any) {
    if (!usuario || !usuario.id) return;

    if (confirm(`Tem certeza que deseja excluir permanentemente o usuário "${usuario.nome}"?`)) {
      this.http.delete(`${this.apiUrl}/usuarios/${usuario.id}`).subscribe({
        next: () => {
          alert('Usuário excluído com sucesso!');
          this.carregarUsuarios();
        },
        error: (err) => {
          console.error('Erro ao excluir usuário:', err);
          alert('Erro ao excluir usuário.');
        }
      });
    }
  }

  ordenarPorNome() {
    this.usuarios.sort((a, b) => {
      const nomeA = a.nome || '';
      const nomeB = b.nome || '';
      return nomeA.localeCompare(nomeB, 'pt-BR', { sensitivity: 'base' });
    });
  }


  carregarUsuarios() {
    console.log('Buscando usuários...');
    this.http.get<any[]>(`${this.apiUrl}/solicitacoes`).subscribe({
      next: (dados) => {
        console.log('Dados recebidos:', dados);
        if (dados && Array.isArray(dados)) {
          this.usuarios = dados;
          this.ordenarPorNome();
          this.cdr.detectChanges(); 
        } else {
          console.warn('Dados inválidos recebidos');
        }
      },
      error: (err) => console.error('Erro de conexão:', err)
    });
  }

  alterarCargo(usuario: any, novoCargo: string) {
    this.http.post(`${this.apiUrl}/decidir-acesso`, { 
      id: usuario.id, 
      novoStatus: usuario.status, 
      novoRole: novoCargo 
    }).subscribe(() => {
      usuario.role = novoCargo;
      this.carregarUsuarios();
    });
  }

  alterarStatus(usuario: any, novoStatus: string) {
    this.http.post(`${this.apiUrl}/decidir-acesso`, { 
      id: usuario.id, 
      novoStatus: novoStatus, 
      novoRole: usuario.role 
    }).subscribe(() => {
      usuario.status = novoStatus;
      console.log('Status atualizado com sucesso');
      this.carregarUsuarios();
    });
  }
}