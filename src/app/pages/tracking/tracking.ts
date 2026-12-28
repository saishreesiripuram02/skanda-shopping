import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/auth/admin-auth';
import { ORDER_STAGES, OrdersService } from '../../core/services/orders';
import { ProfileService } from '../../core/services/profile';
import type { OrderStatus } from '../../core/services/orders';

@Component({
  selector: 'app-tracking',
  imports: [RouterLink],
  templateUrl: './tracking.html',
  styleUrl: './tracking.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Tracking {
  readonly orders = inject(OrdersService);
  private readonly profileService = inject(ProfileService);
  private readonly adminAuth = inject(AdminAuthService);
  readonly stages = ORDER_STAGES;

  get isLoggedIn(): boolean {
    return this.profileService.isShopperLoggedIn() || this.adminAuth.isAdmin();
  }

  isComplete(currentStatus: OrderStatus, stage: OrderStatus): boolean {
    const currentIndex = ORDER_STAGES.findIndex((item) => item.status === currentStatus);
    const stageIndex = ORDER_STAGES.findIndex((item) => item.status === stage);
    return currentIndex >= stageIndex;
  }

  formatDate(value: string): string {
    return new Intl.DateTimeFormat('en', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(value));
  }
}
