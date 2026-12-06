import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  // -------------------------------------------------------
  // AUTENTICAÇÃO E USUÁRIOS
  // -------------------------------------------------------

  login(credentials: any): Observable<any> {
    const payload = {
      email: credentials.email,
      senha: credentials.senha
    };
    return this.http.post(`${this.apiUrl}/login`, payload);
  }

  registrar(dados: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrar`, dados);
  }

  // Retorna o ID do usuário logado armazenado no localStorage
  getUsuarioId(): number {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
    return usuario.id || 1; // Retorna o ID salvo ou 1 por padrão
  }

  // -------------------------------------------------------
  // FLORICULTURAS E FLORES
  // -------------------------------------------------------

  getFloriculturas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/localizacoes`);
  }

  cadastrarLocalizacao(dados: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/localizacoes`, dados);
  }

  getFloresPorFloricultura(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/floriculturas/${id}/flores`);
  }

  cadastrarFlor(dados: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/flores`, dados);
  }

  editarFlor(id: number, dados: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/flores/${id}`, dados);
  }

  excluirFlor(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/flores/${id}`);
  }

  // -------------------------------------------------------
  // CARRINHO E PEDIDOS
  // -------------------------------------------------------

  getCarrinho(usuarioId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/pedidos/carrinho/${usuarioId}`);
  }

  atualizarItemCarrinho(usuarioId: number, florId: number, quantidade: number, precoUnitario: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pedidos/carrinho/item`, {
      usuario_id: usuarioId,
      flor_id: florId,
      quantidade: quantidade,
      preco_unitario: precoUnitario
    });
  }

  finalizarPedido(pedidoId: number, subtotal: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pedidos/finalizar`, {
      pedido_id: pedidoId,
      subtotal: subtotal
    });
  }

  getHistoricoPedidos(usuarioId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/pedidos/historico/${usuarioId}`);
  }
}