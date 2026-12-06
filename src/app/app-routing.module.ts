{
  path: 'flores',
  loadComponent: () => import('./flores/flores.page').then( m => m.FloresPage)
}

const routes: Routes = [
  // ... outras rotas existentes (como login, home...)
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.page').then(m => m.AdminPage)
  },
  {
    path: 'flores',
    loadComponent: () => import('./flores/flores.page').then(m => m.FloresPage)
  },
  {
    path: 'floricultura',
    loadChildren: () => import('./floricultura/floricultura.module').then( m => m.FloriculturaPageModule)
  },
  {
    path: 'permicoes',
    loadChildren: () => import('./permicoes/permicoes.module').then( m => m.PermicoesPageModule)
  },
  {
    path: 'mapa-usuario',
    loadChildren: () => import('./paginas/mapa-usuario/mapa-usuario.module').then( m => m.MapaUsuarioPageModule)
  },
  {
    path: 'visualizar-flores',
    loadChildren: () => import('./paginas/visualizar-flores/visualizar-flores.module').then( m => m.VisualizarFloresPageModule)
  },
  {
    path: 'usuario',
    loadChildren: () => import('./usuario/usuario.module').then( m => m.UsuarioPageModule)
  },
  {
    path: 'mapa-usuario',
    loadChildren: () => import('./mapa-usuario/mapa-usuario.module').then( m => m.MapaUsuarioPageModule)
  },
  {
    path: 'visualizar-flores',
    loadChildren: () => import('./visualizar-flores/visualizar-flores.module').then( m => m.VisualizarFloresPageModule)
  },
  {
    path: 'catalogo',
    loadChildren: () => import('./catalogo/catalogo.module').then( m => m.CatalogoPageModule)
  },
  {
    path: 'carrinho',
    loadChildren: () => import('./carrinho/carrinho.module').then( m => m.CarrinhoPageModule)
  },
  {
    path: 'pedidos',
    loadChildren: () => import('./pedidos/pedidos.module').then( m => m.PedidosPageModule)
  }
];
