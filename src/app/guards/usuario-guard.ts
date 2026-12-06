import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const usuarioGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const role = localStorage.getItem('usuario_role');

  if (role === 'usuario') {
    return true;
  } else {
    // Bloqueia e envia de volta ao login se não for um usuário comum
    router.navigate(['/login']);
    return false;
  }
};