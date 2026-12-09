import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'publicar',
    loadComponent: () => import('./publicar/publicar.page').then((m) => m.PublicarPage),
  },
  {
    path: 'editar-mascota/:id',
    loadComponent: () => import('./publicar/publicar.page').then((m) => m.PublicarPage),
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.page').then((m) => m.AdminPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
