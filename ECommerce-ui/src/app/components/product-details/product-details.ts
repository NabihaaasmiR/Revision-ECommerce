import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product';
import { StatusLabelPipe } from '../../pipes/status-label-pipe';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusLabelPipe],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);

  product: Product | null = null;
  statusMessage = 'Loading product details...';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.statusMessage = 'Invalid product ID.';
      return;
    }

    this.productService.getById(id).subscribe({
      next: (data) => (this.product = data),
      error: () => (this.statusMessage = 'Product not found.')
    });
  }
}