import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { NoticesSubscription } from '../../../shared/data/subscription';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationsSubscriptionsService } from '../../../shared/services/notifications-subscriptions.service';
import { NoticesSubscriptionComponent } from '../../../shared/components/forms/notices-subscription/notices-subscription.component';

@Component({
    selector: 'app-edit-notices-subscription',
    templateUrl: './edit-notices-subscription.component.html',
    styleUrls: ['./edit-notices-subscription.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NoticesSubscriptionComponent]
})
export class EditNoticesSubscriptionComponent {
    private subscriptionsService = inject(NotificationsSubscriptionsService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);

    subscription?: NoticesSubscription;

    constructor() {
        this.route.params.subscribe(params => {
            this.subscriptionsService.getSubscription(params['id']).subscribe((subscription: NoticesSubscription) => {
                this.subscription = subscription;
            });
        });
    }

    success() {
        this.router.navigateByUrl("/user/subscriptions/notices");
    }

    cancel() {
        this.router.navigateByUrl("/user/subscriptions/notices");
    }
}
