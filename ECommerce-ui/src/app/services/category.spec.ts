import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CategoryService } from './category';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CategoryService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should call GET /api/categories', () => {
    const mockData = [{ categoryId: 1, categoryName: 'Electronics', description: 'Tech', isActive: true }];

    service.getAll().subscribe((res) => {
      expect(res).toEqual(mockData);
    });

    const req = httpMock.expectOne('http://localhost:5000/api/categories');
    expect(req.request.method).toBe('GET');
    req.flush(mockData);
  });
});