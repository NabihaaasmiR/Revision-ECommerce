import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../models/product.model';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>([]);
  readonly items$ = this.itemsSubject.asObservable();

  get items(): CartItem[] {
    return this.itemsSubject.value;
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
      this.itemsSubject.next(
        current.map((item, idx) =>
          idx === index ? { ...item, quantity: item.quantity + 1 } : item
        )
      );
    } else {
      this.itemsSubject.next([...current, { product, quantity: 1 }]);
    }
  }

  removeItem(productId: number): void {
    const current = this.items;
    const index = current.findIndex((item) => item.product.productId === productId);
    if (index === -1) {
      return;
    }

    const updated = current
      .map((item, idx) =>
        idx === index ? { ...item, quantity: item.quantity - 1 } : item
      )
      .filter((item) => item.quantity > 0);

    this.itemsSubject.next(updated);
  }

  buyProduct(product: Product): void {
    this.removeItem(product.productId);
  }
}