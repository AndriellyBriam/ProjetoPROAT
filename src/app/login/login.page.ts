import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { IonicModule, LoadingController, AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, ReactiveFormsModule]
})
export class LoginPage implements OnInit {

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    senha: new FormControl('', [Validators.required, Validators.minLength(4)])
  });

  nomeRegistro: string = '';
  emailRegistro: string = '';

  constructor(
    private router: Router,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private authService: AuthService
  ) {}

  ngOnInit() {}

  async formLogin() {
    if (this.loginForm.invalid) {
      this.mostrarAlerta('Erro', 'Por favor, preencha os campos corretamente.');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Autenticando...' });
    await loading.present();

    this.authService.login(this.loginForm.value).subscribe({
      next: async (resposta: any) => {
        await loading.dismiss();
        localStorage.setItem('usuario_role', resposta.role);
        this.router.navigate([resposta.role === 'admin' ? '/permicoes' : '/usuario'], { replaceUrl: true });
      },
      error: async (erro: any) => {
        await loading.dismiss();
        console.log('Erro detalhado:', erro.error); 
    
    const msg = erro.error?.mensagem || 'Erro ao conectar ao servidor.';
    this.mostrarAlerta('Erro no Login', msg);
}
    });
  }

  recuperarSenha() {
    this.mostrarAlerta('Recuperação', 'Instruções enviadas para o seu e-mail.');
  }

  async solicitarAcesso() {
    if (!this.nomeRegistro || !this.emailRegistro) {
      this.mostrarAlerta('Atenção', 'Preencha todos os campos!');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Enviando solicitação...' });
    await loading.present();

    this.authService.registrar({ nome: this.nomeRegistro, email: this.emailRegistro }).subscribe({
      next: async (resposta: any) => {
        await loading.dismiss();
        this.mostrarAlerta('Sucesso', resposta.mensagem || 'Solicitação enviada! Aguarde a aprovação.');
        this.nomeRegistro = '';
        this.emailRegistro = '';
      },
      error: async (erro: any) => {
        await loading.dismiss();
        const msg = erro.error?.mensagem || erro.error?.erro || 'Erro ao enviar solicitação.';
        this.mostrarAlerta('Erro', msg);
      }
    });
}

  async mostrarAlerta(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header: header,
      message: message,
      buttons: ['OK']
    });
    await alert.present();
  }
}