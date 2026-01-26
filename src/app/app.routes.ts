import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'calculadora',
    pathMatch: 'full',
  },
  {
    path: 'calculadora',
    loadComponent: () =>
      import('./calculadora/calculadora.page').then(m => m.CalculadoraPage),
  },
  {
    path: 'tela1',
    loadComponent: () =>
      import('./tela1/tela1.page').then(m => m.Tela1Page),
  },
  {
    path: 'tela2',
    loadComponent: () =>
      import('./tela2/tela2.page').then(m => m.Tela2Page),
  },
  {
    path: 'tela3',
    loadComponent: () =>
      import('./tela3/tela3.page').then(m => m.Tela3Page),
  },
  {
    path: 'tela4',
    loadComponent: () =>
      import('./tela4/tela4.page').then(m => m.Tela4Page),
  },
];
