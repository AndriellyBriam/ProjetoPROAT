import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const role = localStorage.getItem('usuario_role');

  if (role === 'admin') {
    return true; // Administrador passa
  } else {
    router.navigate(['/login']); // Bloqueia e manda para o login
    return false;
  }
};