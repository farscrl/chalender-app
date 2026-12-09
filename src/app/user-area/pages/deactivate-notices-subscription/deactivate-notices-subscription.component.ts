import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationsSubscriptionsService } from '../../../shared/services/notifications-subscriptions.service';

@Component({
    selector: 'app-deactivate-notices-subscription',
    templateUrl: './deactivate-notices-subscription.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./deactivate-notices-subscription.component.scss']
})
export class DeactivateNoticesSubscriptionComponent {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private subscriptionsService = inject(NotificationsSubscriptionsService);

    subscriptionId?: string;

    constructor() {
        this.route.params.subscribe(params => {
            this.subscriptionId = params['id'];

            if (!this.subscriptionId) {
                this.router.navigateByUrl("/");
            }
        });
    }

    disableSubscription() {
        this.subscriptionsService.disableSubscription(this.subscriptionId!).subscribe(() => {
            this.router.navigateByUrl("/");
        });
    }

    cancel() {
        this.router.navigateByUrl("/");
    }
}
