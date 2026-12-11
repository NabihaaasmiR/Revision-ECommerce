import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environment';
import { AdminDashboardComponent } from './admin-dashboard';

describe('AdminDashboardComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  it('renders summary cards from dashboard report endpoint', () => {
    const fixture = TestBed.createComponent(AdminDashboardComponent);
    fixture.detectChanges();

    const req = httpMock.expectOne(`${environment.apiUrl}/api/dashboard/report`);
    req.flush({
      summary: {
        totalSales: 1599,
        totalOrders: 1,
        totalProducts: 2,
        totalCustomers: 2,
        lowStockCount: 0,
        outOfStockCount: 0
      },
      orderStatusBreakdown: [{ orderStatus: 'Confirmed', orderCount: 1, totalAmount: 1599 }],
      productSales: [{ productId: 4, productName: 'C# in Depth', orderCount: 1, unitsSold: 1, totalSales: 1599 }],
      lowStockItems: []
    });

    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Total Sales');
    expect(text).toContain('Total Orders');
    expect(text).toContain('Total Products');
    expect(text).toContain('Total Customers');
    expect(text).toContain('C# in Depth');
    httpMock.verify();
  });
});