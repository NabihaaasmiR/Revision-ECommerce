import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CartService } from '../../services/cart';
import { Cart } from '../../models/cart';

@Component({
  selector: 'app-shopping-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './shopping-cart.html',
  styleUrl: './shopping-cart.css'
})
export class ShoppingCartComponent implements OnInit, OnDestroy {
  private readonly cartService = inject(CartService);
  private readonly destroy$ = new Subject<void>();

  cart: Cart = { cartId: 0, items: [], totalItems: 0, totalAmount: 0 };
  loading = false;
  errorMessage = '';
  statusMessage = '';

  ngOnInit(): void {
    this.cartService.cart$
      .pipe(takeUntil(this.destroy$))
      .subscribe((cart: Cart) => {
        this.cart = cart;
      });

    this.fetchCart();
  }

  fetchCart(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cartService.loadCart().subscribe({
      next: () => {
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.errorMessage = this.extractErrorMessage(err, 'Failed to load shopping cart.');
      }
    });
  }

  updateQuantity(productId: number, nextQuantity: number): void {
    this.errorMessage = '';
    this.statusMessage = '';

    if (nextQuantity <= 0) {
      this.errorMessage = 'Quantity must be at least 1.';
      return;
    }

    this.cartService.updateQuantity(productId, nextQuantity).subscribe({
      next: () => {
        this.statusMessage = 'Cart quantity updated.';
      },
      error: (err: unknown) => {
        this.errorMessage = this.extractErrorMessage(err, 'Could not update quantity.');
      }
    });
  }

  removeItem(productId: number): void {
    this.errorMessage = '';
    this.statusMessage = '';

    this.cartService.removeItem(productId).subscribe({
      next: () => {
        this.statusMessage = 'Item removed from cart.';
      },
      error: (err: unknown) => {
        this.errorMessage = this.extractErrorMessage(err, 'Could not remove item.');
      }
    });
  }

  private extractErrorMessage(err: unknown, fallback: string): string {
    if (typeof err === 'object' && err !== null && 'error' in err) {
      const payload = (err as { error?: { message?: string } }).error;
      if (payload?.message) {
        return payload.message;
      }
    }
    return fallback;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}