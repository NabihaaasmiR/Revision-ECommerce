import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product, CreateProductRequest } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { CartService } from '../../services/cart';
import { StatusLabelPipe } from '../../pipes/status-label-pipe';
import { HighlightInactiveDirective } from '../../directives/highlight-inactive';
import { AuthService } from '../../services/auth';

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
  readonly cartService = inject(CartService);
  readonly authService = inject(AuthService);

  products: Product[] = [];
  categories: Category[] = [];
  selectedCategoryId = 0;
  totalCartItems = 0;
  editingId: number | null = null;
  errorMessage = '';
  statusMessage = '';

  formModel: CreateProductRequest = {
    productName: '',
    description: '',
    sku: '',
    price: 0,
    stockQuantity: 0,
    categoryId: 0,
    isActive: true
  };

  get filteredProducts(): Product[] {
    const categoryId = Number(this.selectedCategoryId);
    if (!categoryId || categoryId === 0) {
      return this.products;
    }
    return this.products.filter((p) => p.categoryId === categoryId);
  }

  ngOnInit(): void {
    this.totalCartItems = this.cartService.getTotalCount();
    this.cartService.items$.subscribe((items) => {
      this.totalCartItems = items.reduce((sum, item) => sum + item.quantity, 0);
      this.cdr.markForCheck();
    });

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

  selectCategory(categoryId: number): void {
    this.selectedCategoryId = categoryId;
    this.cdr.markForCheck();
  }

  saveProduct(): void {
    if (!this.authService.isAdmin()) {
      return;
    }

    const name = this.formModel.productName.trim();
    const sku = this.formModel.sku.trim();

    if (!name || !sku || this.formModel.price < 0 || this.formModel.stockQuantity < 0 || this.formModel.categoryId <= 0) {
      this.errorMessage = 'Enter valid product name, SKU, price, stock, and category.';
      this.cdr.markForCheck();
      return;
    }

    this.errorMessage = '';
    this.statusMessage = '';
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
          this.statusMessage = 'Product updated successfully.';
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
          this.statusMessage = 'Product created successfully.';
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
    if (!this.authService.isAdmin()) {
      return;
    }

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
    if (!this.authService.isAdmin()) {
      return;
    }

    this.errorMessage = '';
    this.statusMessage = '';
    this.productService.delete(id).subscribe({
      next: () => {
        this.products = this.products.filter((p) => p.productId !== id);
        if (this.editingId === id) {
          this.resetForm();
        }
        this.statusMessage = 'Product deleted.';
        this.cdr.markForCheck();
        this.loadProducts();
      },
      error: () => {
        this.errorMessage = 'Failed to delete product.';
        this.cdr.markForCheck();
      }
    });
  }

  addToCart(product: Product): void {
    this.errorMessage = '';
    this.cartService.addItem(product);
    this.statusMessage = `${product.productName} added to cart.`;
    this.cdr.markForCheck();
  }

  removeFromCart(product: Product): void {
    this.errorMessage = '';
    if (this.cartService.getQuantity(product.productId) <= 0) {
      return;
    }
    this.cartService.removeItem(product.productId);
    this.statusMessage = `${product.productName} removed from cart.`;
    this.cdr.markForCheck();
  }

  buyNow(product: Product): void {
    this.errorMessage = '';
    this.cartService.buyProduct(product);
    this.statusMessage = `Purchased ${product.productName}.`;
    this.cdr.markForCheck();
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