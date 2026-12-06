import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ItemCarrinho {
  flor: any;
  quantidade: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private storageKey = 'itens_carrinho';
  private cartSubject = new BehaviorSubject<ItemCarrinho[]>(this.carregarDoStorage());

  cart$ = this.cartSubject.asObservable();

  constructor() { }

  private carregarDoStorage(): ItemCarrinho[] {
    const dados = localStorage.getItem(this.storageKey);
    return dados ? JSON.parse(dados) : [];
  }

  private salvar(itens: ItemCarrinho[]) {
    localStorage.setItem(this.storageKey, JSON.stringify(itens));
    this.cartSubject.next(itens);
  }

  getItens(): ItemCarrinho[] {
    return this.cartSubject.getValue();
  }

  adicionar(produto: any) {
    const itens = this.getItens();
    const index = itens.findIndex(i => i.flor.id === produto.id);

    if (index > -1) {
      itens[index].quantidade += 1;
    } else {
      itens.push({ flor: produto, quantidade: 1 });
    }

    this.salvar(itens);
  }

  alterarQuantidade(florId: number, delta: number) {
    let itens = this.getItens();
    const index = itens.findIndex(i => i.flor.id === florId);

    if (index > -1) {
      itens[index].quantidade += delta;

      if (itens[index].quantidade <= 0) {
        itens.splice(index, 1);
      }

      this.salvar(itens);
    }
  }

  remover(florId: number) {
    const itens = this.getItens().filter(i => i.flor.id !== florId);
    this.salvar(itens);
  }

  limparCarrinho(): ItemCarrinho[] {
    localStorage.removeItem(this.storageKey);
    this.cartSubject.next([]);
    return [];
  }

    getCarrinho(usuarioId: number) {
  return this.http.get(`${this.apiUrl}/carrinho/${usuarioId}`);
    }

  getSubtotal(): number {
    return this.getItens().reduce((total, item) => {
      const preco = parseFloat(item.flor.preco || item.flor.valor || 0);
      return total + (preco * item.quantidade);
    }, 0);
  }
}