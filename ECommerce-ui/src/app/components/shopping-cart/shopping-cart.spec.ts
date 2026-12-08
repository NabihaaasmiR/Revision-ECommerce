import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ShoppingCartComponent } from './shopping-cart';
import { CartService } from '../../services/cart';
import { Cart } from '../../models/cart';

describe('ShoppingCartComponent', () => {
  let fixture: ComponentFixture<ShoppingCartComponent>;
  let component: ShoppingCartComponent;
  let cartSubject: BehaviorSubject<Cart>;
  let mockCartService: {
    cart$: BehaviorSubject<Cart>;
    loadCart: ReturnType<typeof vi.fn>;
    updateQuantity: ReturnType<typeof vi.fn>;
    removeItem: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    cartSubject = new BehaviorSubject<Cart>({
      cartId: 1,
      items: [
        {
          cartItemId: 1,
          productId: 3,
          productName: 'Wireless Mouse',
          unitPrice: 849,
          quantity: 2,
          stockQuantity: 10,
          subtotal: 1698
        }
      ],
      totalItems: 2,
      totalAmount: 1698
    });

    mockCartService = {
      cart$: cartSubject,
      loadCart: vi.fn().mockReturnValue(of(cartSubject.value)),
      updateQuantity: vi.fn().mockReturnValue(of(cartSubject.value)),
      removeItem: vi.fn().mockReturnValue(of({ cartId: 1, items: [], totalItems: 0, totalAmount: 0 }))
    };

    await TestBed.configureTestingModule({
      imports: [ShoppingCartComponent],
      providers: [provideRouter([]), { provide: CartService, useValue: mockCartService }]
    }).compileComponents();

    fixture = TestBed.createComponent(ShoppingCartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should reject non-positive quantity updates', () => {
    component.updateQuantity(3, 0);
    expect(component.errorMessage).toBe('Quantity must be at least 1.');
    expect(mockCartService.updateQuantity).not.toHaveBeenCalled();
  });

  it('should display backend stock error when update fails', () => {
    mockCartService.updateQuantity.mockReturnValueOnce(
      throwError(() => ({ error: { message: 'Only 2 unit(s) available in stock.' } }))
    );

    component.updateQuantity(3, 5);
    expect(component.errorMessage).toBe('Only 2 unit(s) available in stock.');
  });

  it('should remove an item from the cart', () => {
    component.removeItem(3);
    expect(mockCartService.removeItem).toHaveBeenCalledWith(3);
  });
});