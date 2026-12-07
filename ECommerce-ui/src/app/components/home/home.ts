import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { HealthService } from '../../services/health';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly healthService = inject(HealthService);
  private subscription?: Subscription;

  systemStatus = 'Initializing...';

  ngOnInit(): void {
    this.refreshStatus();
  }

  refreshStatus(): void {
    this.systemStatus = 'Checking API and database...';
    this.subscription?.unsubscribe();

    this.subscription = this.healthService.checkHealth().subscribe({
      next: (res) => {
        this.systemStatus = `API: ${res.api} | DB: ${res.database}`;
      },
      error: () => {
        this.systemStatus = 'API or DB connection failed';
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}