import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { CategoryManagementComponent } from './components/category-management/category-management';
import { ProductManagementComponent } from './components/product-management/product-management';
import { ProductDetailsComponent } from './components/product-details/product-details';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'categories', component: CategoryManagementComponent },
  { path: 'products', component: ProductManagementComponent },
  { path: 'products/:id', component: ProductDetailsComponent },
  { path: '**', redirectTo: '' }
];