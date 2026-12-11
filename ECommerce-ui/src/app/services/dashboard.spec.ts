import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { DashboardSummary } from '../models/dashboard';
import { DashboardService } from './dashboard';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/dashboard`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), DashboardService]
    });
    service = TestBed.inject(DashboardService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('fetches dashboard summary and updates computed signals', () => {
    const mockSummary: DashboardSummary = {
      totalSales: 1599,
      totalOrders: 1,
      totalProducts: 2,
      totalCustomers: 2,
      lowStockCount: 0,
      outOfStockCount: 0
    };

    service.loadSummary().subscribe();
    const req = httpMock.expectOne(`${baseUrl}/summary`);
    expect(req.request.method).toBe('GET');
    req.flush(mockSummary);

    expect(service.totalSales()).toBe(1599);
    expect(service.totalOrders()).toBe(1);
    expect(service.totalProducts()).toBe(2);
    expect(service.totalCustomers()).toBe(2);
    httpMock.verify();
  });
});