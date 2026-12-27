import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', loadComponent: () => import('./pages/home/home').then((c) => c.Home) },
  { path: 'shopping', loadComponent: () => import('./pages/shopping/shopping').then((c) => c.Shopping) },
  { path: 'cart', loadComponent: () => import('./pages/cart/cart').then((c) => c.Cart) },
  { path: 'checkout', loadComponent: () => import('./pages/checkout/checkout').then((c) => c.Checkout) },
  { path: 'profile', loadComponent: () => import('./pages/profile/profile').then((c) => c.Profile) },
  { path: '**', redirectTo: 'home' },
];
