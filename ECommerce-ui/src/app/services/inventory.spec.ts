import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { InventoryItem } from '../models/inventory';
import { InventoryService } from './inventory';

describe('InventoryService', () => {
  let service: InventoryService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/inventory`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), InventoryService]
    });
    service = TestBed.inject(InventoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('loads inventory and computes low-stock and out-of-stock signals', () => {
    const mockData: InventoryItem[] = [
      { inventoryId: 1, productId: 3, productName: 'Wireless Mouse', sku: 'SKU-WM-001', availableStock: 30, reorderLevel: 10, stockStatus: 'Healthy', lastUpdated: '2026-12-11T10:00:00Z' },
      { inventoryId: 2, productId: 4, productName: 'C# in Depth', sku: 'SKU-CS-002', availableStock: 4, reorderLevel: 10, stockStatus: 'LowStock', lastUpdated: '2026-12-11T10:00:00Z' },
      { inventoryId: 3, productId: 5, productName: 'Mechanical Keyboard', sku: 'SKU-MK-003', availableStock: 0, reorderLevel: 5, stockStatus: 'OutOfStock', lastUpdated: '2026-12-11T10:00:00Z' }
    ];

    service.loadAll().subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockData);

    expect(service.items().length).toBe(3);
    expect(service.lowStockItems().length).toBe(1);
    expect(service.outOfStockItems().length).toBe(1);
    expect(service.alertCount()).toBe(2);
    httpMock.verify();
  });

  it('adjusts stock via PATCH and updates item signal', () => {
    const initial: InventoryItem = {
      inventoryId: 1, productId: 3, productName: 'Wireless Mouse', sku: 'SKU-WM-001',
      availableStock: 30, reorderLevel: 10, stockStatus: 'Healthy', lastUpdated: '2026-12-11T10:00:00Z'
    };
    service.items.set([initial]);

    service.adjustStock(3, { quantityDelta: 5 }).subscribe();
    const req = httpMock.expectOne(`${baseUrl}/products/3/adjust`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ quantityDelta: 5 });

    req.flush({ ...initial, availableStock: 35 });
    expect(service.items()[0].availableStock).toBe(35);
    httpMock.verify();
  });
});