import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Product } from '../models/product.model';
import { Cart, CartItem as CartLineItem } from '../models/cart';

export interface LocalCartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<LocalCartItem[]>([]);
  readonly items$ = this.itemsSubject.asObservable();

  private readonly cartSubject = new BehaviorSubject<Cart>({
    cartId: 0,
    items: [],
    totalItems: 0,
    totalAmount: 0
  });
  readonly cart$: Observable<Cart> = this.cartSubject.asObservable();

  get items(): LocalCartItem[] {
    return this.itemsSubject.value;
  }

  private mapToCart(localItems: LocalCartItem[]): Cart {
    const mappedItems: CartLineItem[] = localItems.map((entry, index) => {
      const unitPrice = Number(entry.product.price ?? 0);
      return {
        cartItemId: index + 1,
        productId: entry.product.productId,
        productName: entry.product.productName,
        unitPrice,
        quantity: entry.quantity,
        stockQuantity: Number(entry.product.stockQuantity ?? 0),
        subtotal: unitPrice * entry.quantity
      };
    });

    const totalItems = mappedItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = mappedItems.reduce((sum, item) => sum + item.subtotal, 0);

    return {
      cartId: this.cartSubject.value.cartId,
      items: mappedItems,
      totalItems,
      totalAmount
    };
  }

  private syncCartState(updatedItems: LocalCartItem[]): void {
    this.itemsSubject.next(updatedItems);
    this.cartSubject.next(this.mapToCart(updatedItems));
  }

  loadCart(): Observable<Cart> {
    this.syncCartState(this.items);
    return of(this.cartSubject.value);
  }

  getQuantity(productId: number): number {
    return this.items.find((item) => item.product.productId === productId)?.quantity ?? 0;
  }

  getTotalCount(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  addItem(product: Product): void {
    const current = this.items;
    const index = current.findIndex((item) => item.product.productId === product.productId);

    if (index > -1) {
      this.syncCartState(
        current.map((item, idx) =>
          idx === index ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      this.syncCartState([...current, { product, quantity: 1 }]);
    }
  }

  updateQuantity(productId: number, nextQuantity: number): Observable<Cart> {
    if (nextQuantity <= 0) {
      return this.removeItem(productId);
    }

    const updated = this.items.map((item) =>
      item.product.productId === productId ? { ...item, quantity: nextQuantity } : item
    );

    this.syncCartState(updated);
    return of(this.cartSubject.value);
  }

  removeItem(productId: number): Observable<Cart> {
    const updated = this.items.filter((item) => item.product.productId !== productId);
    this.syncCartState(updated);
    return of(this.cartSubject.value);
  }

  buyProduct(product: Product): void {
    this.removeItem(product.productId).subscribe();
  }
}