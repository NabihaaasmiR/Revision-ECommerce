import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { InventoryManagementComponent } from './inventory-management';

describe('InventoryManagementComponent', () => {
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/api/inventory`;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventoryManagementComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  it('blocks zero quantity delta before sending request', () => {
    const fixture = TestBed.createComponent(InventoryManagementComponent);
    fixture.detectChanges();

    const loadReq = httpMock.expectOne(baseUrl);
    loadReq.flush([
      {
        inventoryId: 1,
        productId: 3,
        productName: 'Wireless Mouse',
        sku: 'SKU-WM-001',
        availableStock: 30,
        reorderLevel: 10,
        stockStatus: 'Healthy',
        lastUpdated: '2026-12-11T10:00:00Z'
      }
    ]);
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.quantityDelta.set(0);
    comp.submitAdjustment();
    fixture.detectChanges();

    expect(comp.formError()).toContain('non-zero integer');
    httpMock.expectNone(`${baseUrl}/products/3/adjust`);
    httpMock.verify();
  });
});