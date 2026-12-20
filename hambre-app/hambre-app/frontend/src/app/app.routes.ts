import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'HAMBRE · Comida ecuatoriana',
    loadComponent: () => import('./pages/inicio/inicio').then((m) => m.Inicio)
  },
  {
    path: 'ingresar',
    title: 'Ingresar · HAMBRE',
    loadComponent: () => import('./pages/ingresar/ingresar').then((m) => m.Ingresar)
  },
  {
    path: 'cocina',
    title: 'Cocina · HAMBRE',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/cocina/cocina').then((m) => m.Cocina)
  },
  {
    path: 'admin',
    title: 'Administración · HAMBRE',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin)
  },
  { path: '**', redirectTo: '' }
];
