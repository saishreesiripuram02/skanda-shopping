import { Routes } from '@angular/router';
import { adminGuard } from './core/auth/admin-auth';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', loadComponent: () => import('./pages/home/home').then((c) => c.Home) },
  { path: 'shopping', loadComponent: () => import('./pages/shopping/shopping').then((c) => c.Shopping) },
  {
    path: 'customer-care',
    loadComponent: () => import('./pages/customer-care/customer-care').then((c) => c.CustomerCare),
  },
  { path: 'wishlist', loadComponent: () => import('./pages/wishlist/wishlist').then((c) => c.Wishlist) },
  {
    path: 'product/:id',
    loadComponent: () => import('./pages/product-detail/product-detail').then((c) => c.ProductDetail),
  },
  { path: 'cart', loadComponent: () => import('./pages/cart/cart').then((c) => c.Cart) },
  { path: 'checkout', loadComponent: () => import('./pages/checkout/checkout').then((c) => c.Checkout) },
  { path: 'tracking', loadComponent: () => import('./pages/tracking/tracking').then((c) => c.Tracking) },
  {
    path: 'login',
    loadComponent: () => import('./pages/shopper-login/shopper-login').then((c) => c.ShopperLogin),
  },
  {
    path: 'admin-login',
    loadComponent: () => import('./pages/admin-login/admin-login').then((c) => c.AdminLogin),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/admin').then((c) => c.Admin),
  },
  { path: 'profile', loadComponent: () => import('./pages/profile/profile').then((c) => c.Profile) },
  { path: '**', redirectTo: 'home' },
];
