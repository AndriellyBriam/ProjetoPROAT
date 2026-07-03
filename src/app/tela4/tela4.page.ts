import { Component } from '@angular/core';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-tela4',
  templateUrl: './tela4.page.html',
  styleUrls: ['./tela4.page.scss'],
})
export class Tela4Page {

  login: string = '';
  senha: string = '';

  constructor(private api: ApiService) {}

  loginUsuario() {
    this.api.login(this.login, this.senha).subscribe({
      next: (res: any) => {
        alert('Login realizado com sucesso!' + res.nome);
        console.log(res);
      },
      error: (err) => {
        alert('Usuário não autorizado ou senha incorreta');
        console.log(err);
      }
    });
  }

  criarConta() {
    const novoUsuario = {
      nome: this.login,
      login: this.login,
      senha: this.senha,
      perfil: 'pendente'
    };

    this.api.cadastrarUsuario(novoUsuario).subscribe({
      next: () => alert('Solicitação enviada ao admin'),
      error: () => alert('Erro ao cadastrar')
    });
  }
  recuperarSenha() {
    this.api.recuperarSenha(this.login).subscribe({
      next: (res: any) => {
        alert('Nova senha: ' + res.novaSenha);
      },
      error: () => {
        alert('Usuário não encontrado');
      }
    });
  }

}