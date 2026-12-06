import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin-guard'; 
import { usuarioGuard } from './guards/usuario-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { 
    path: 'login', 
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage) 
  },

  // --- Rotas de Usuário Protegidas ---
  { 
    path: 'usuario', 
    canActivate: [usuarioGuard], 
    loadComponent: () => import('./usuario/usuario.page').then(m => m.UsuarioPage) 
  },
  {
    path: 'catalogo',
    canActivate: [usuarioGuard],
    loadComponent: () => import('./catalogo/catalogo.page').then(m => m.CatalogoPage)
  },
  { 
    path: 'carrinho',
    canActivate: [usuarioGuard],
    loadComponent: () => import('./carrinho/carrinho.page').then(m => m.CarrinhoPage)
  },
  { 
    path: 'mapa-usuario', 
    canActivate: [usuarioGuard], 
    loadComponent: () => import('./mapa-usuario/mapa-usuario.page').then(m => m.MapaUsuarioPage) 
  },
  { 
    path: 'visualizar-flores/:id', 
    canActivate: [usuarioGuard], 
    loadComponent: () => import('./visualizar-flores/visualizar-flores.page').then(m => m.VisualizarFloresPage) 
  },

  // --- Rotas do Administrador ---
  { 
    path: 'permicoes', 
    canActivate: [adminGuard], 
    loadComponent: () => import('./permicoes/permicoes.page').then(m => m.PermicoesPage) 
  },
  { 
    path: 'floricultura', 
    canActivate: [adminGuard], 
    loadComponent: () => import('./floricultura/floricultura.page').then(m => m.FloriculturaPage) 
  },
  { 
    path: 'mapa-admin', 
    canActivate: [adminGuard], 
    loadComponent: () => import('./mapa/mapa.page').then(m => m.MapaPage) 
  },
  { 
    path: 'flores-admin', 
    canActivate: [adminGuard], 
    loadComponent: () => import('./flores/flores.page').then(m => m.FloresPage) 
  },

  // Redirecionamento para rotas inexistentes
  { path: '**', redirectTo: 'usuario' }
];