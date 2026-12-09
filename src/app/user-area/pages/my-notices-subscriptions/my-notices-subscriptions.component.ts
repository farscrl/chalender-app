import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { NoticesSubscription } from '../../../shared/data/subscription';
import { Router } from '@angular/router';
import { NotificationsSubscriptionsService } from '../../../shared/services/notifications-subscriptions.service';
import { NgbTooltip } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-my-notices-subscriptions',
    templateUrl: './my-notices-subscriptions.component.html',
    styleUrls: ['./my-notices-subscriptions.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgbTooltip]
})
export class MyNoticesSubscriptionsComponent implements OnInit {
    private subscriptionsService = inject(NotificationsSubscriptionsService);
    private router = inject(Router);

    subscriptions: NoticesSubscription[] = [];

    isLoading: boolean = false;

    ngOnInit(): void {
        this.loadData();
    }

    createNew() {
        this.router.navigateByUrl("/user/subscriptions/notices/new");
    }

    edit(subscription: NoticesSubscription) {
        this.router.navigateByUrl('/user/subscriptions/notices/' + subscription.id);
    }

    delete(subscription: NoticesSubscription) {
        this.subscriptionsService.deleteSubscription(subscription.id!).subscribe(() => {
            this.loadData();
        });
    }

    private loadData() {
        this.isLoading = true;
        this.subscriptionsService.getSubscriptions().subscribe(subscriptions => {
            this.subscriptions = subscriptions;
            this.isLoading = false;
        });
    }
}
