import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product, CreateProductRequest } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { StatusLabelPipe } from '../../pipes/status-label-pipe';
import { HighlightInactiveDirective } from '../../directives/highlight-inactive';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, StatusLabelPipe, HighlightInactiveDirective],
  templateUrl: './product-management.html',
  styleUrl: './product-management.css'
})
export class ProductManagementComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  categories: Category[] = [];
  editingId: number | null = null;
  errorMessage = '';

  formModel: CreateProductRequest = {
    productName: '',
    description: '',
    sku: '',
    price: 0,
    stockQuantity: 0,
    categoryId: 0,
    isActive: true
  };

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = [...data];
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load categories.';
        this.cdr.markForCheck();
      }
    });
  }

  loadProducts(): void {
    this.errorMessage = '';
    this.productService.getAll().subscribe({
      next: (data) => {
        this.products = [...data];
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load products.';
        this.cdr.markForCheck();
      }
    });
  }

  saveProduct(): void {
    const name = this.formModel.productName.trim();
    const sku = this.formModel.sku.trim();

    if (!name || !sku || this.formModel.price < 0 || this.formModel.stockQuantity < 0 || this.formModel.categoryId <= 0) {
      this.errorMessage = 'Enter valid product name, SKU, price, stock, and category.';
      this.cdr.markForCheck();
      return;
    }

    this.errorMessage = '';
    const payload: CreateProductRequest = {
      productName: name,
      description: this.formModel.description?.trim() || null,
      sku,
      price: Number(this.formModel.price),
      stockQuantity: Number(this.formModel.stockQuantity),
      categoryId: Number(this.formModel.categoryId),
      isActive: this.formModel.isActive
    };

    const selectedCategoryName =
      this.categories.find((c) => c.categoryId === payload.categoryId)?.categoryName ?? '';

    if (this.editingId !== null) {
      const currentId = this.editingId;
      this.productService.update(currentId, payload).subscribe({
        next: () => {
          this.products = this.products.map((p) =>
            p.productId === currentId
              ? { ...p, ...payload, productId: currentId, categoryName: selectedCategoryName || p.categoryName }
              : p
          );
          this.resetForm();
          this.cdr.markForCheck();
          this.loadProducts();
        },
        error: () => {
          this.errorMessage = 'Failed to update product.';
          this.cdr.markForCheck();
        }
      });
    } else {
      this.productService.create(payload).subscribe({
        next: (created) => {
          if (created) {
            this.products = [
              ...this.products,
              { ...created, categoryName: created.categoryName || selectedCategoryName }
            ];
          }
          this.resetForm();
          this.cdr.markForCheck();
          this.loadProducts();
        },
        error: () => {
          this.errorMessage = 'Failed to create product.';
          this.cdr.markForCheck();
        }
      });
    }
  }

  startEdit(product: Product): void {
    this.editingId = product.productId;
    this.formModel = {
      productName: product.productName,
      description: product.description ?? '',
      sku: product.sku,
      price: product.price,
      stockQuantity: product.stockQuantity,
      categoryId: product.categoryId,
      isActive: product.isActive
    };
  }

  deleteProduct(id: number): void {
    this.errorMessage = '';
    this.productService.delete(id).subscribe({
      next: () => {
        this.products = this.products.filter((p) => p.productId !== id);
        if (this.editingId === id) {
          this.resetForm();
        }
        this.cdr.markForCheck();
        this.loadProducts();
      },
      error: () => {
        this.errorMessage = 'Failed to delete product.';
        this.cdr.markForCheck();
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.formModel = {
      productName: '',
      description: '',
      sku: '',
      price: 0,
      stockQuantity: 0,
      categoryId: 0,
      isActive: true
    };
  }
}