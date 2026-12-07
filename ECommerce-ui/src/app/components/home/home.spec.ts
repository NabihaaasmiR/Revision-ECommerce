import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { HomeComponent } from './home';

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should set status on init', () => {
    expect(component.systemStatus).toBe('System Operational');
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.status-text')?.textContent).toContain('System Operational');
  });

  it('should update status when button is clicked', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    expect(component.systemStatus).toBe('System Operational (Verified)');
  });
});