import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
    private baseUrl = 'http://localhost:3000';

    constructor(private http: HttpClient) {}

    login(login: string, senha: string) {
        return this.http.post(`${this.url}/login`, { login, senha });
    }

  cadastrarUsuario(dados: any) {
    return this.http.post(`${this.url}/usuarios`, dados);
  }

  listarUsuarios() {
    return this.http.get(`${this.url}/usuarios`);
  }
  recuperarSenha(login: string) {
    return this.http.post(`${this.url}/recuperar-senha`, { login });
  }

}
