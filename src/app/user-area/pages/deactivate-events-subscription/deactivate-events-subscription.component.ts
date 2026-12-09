import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventsSubscriptionsService } from '../../../shared/services/events-subscriptions.service';

@Component({
    selector: 'app-deactivate-events-subscription',
    templateUrl: './deactivate-events-subscription.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./deactivate-events-subscription.component.scss']
})
export class DeactivateEventsSubscriptionComponent {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private subscriptionsService = inject(EventsSubscriptionsService);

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
