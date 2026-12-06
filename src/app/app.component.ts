import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular'; 
import { Router, RouterLink } from '@angular/router'; 
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import * as icons from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [IonicModule, RouterLink, CommonModule],
})
export class AppComponent {

  constructor(private router: Router) {
    this.registrarIcones();
  }

  private registrarIcones() {
    addIcons({
      ...icons
    });
  }

  isAdmin(): boolean {
    return localStorage.getItem('usuario_role') === 'admin';
  }

  isUsuario(): boolean {
    return localStorage.getItem('usuario_role') === 'usuario';
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('usuario_role');
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login'], { replaceUrl: true });
  }
}