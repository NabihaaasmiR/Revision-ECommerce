import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { CategoryManagementComponent } from './components/category-management/category-management';
import { ProductManagementComponent } from './components/product-management/product-management';
import { ProductDetailsComponent } from './components/product-details/product-details';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'categories', component: CategoryManagementComponent, canActivate: [authGuard, adminGuard] },
  { path: 'products', component: ProductManagementComponent, canActivate: [authGuard] },
  { path: 'products/:id', component: ProductDetailsComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' }
];