import { Component, Input, ChangeDetectionStrategy, inject } from '@angular/core';
import { NoticesSubscription } from '../../../shared/data/subscription';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
import { NoticesSubscriptionComponent } from '../../../shared/components/forms/notices-subscription/notices-subscription.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-new-notices-subscription',
    templateUrl: './new-notices-subscription.component.html',
    styleUrls: ['./new-notices-subscription.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NoticesSubscriptionComponent, TranslatePipe]
})
export class NewNoticesSubscriptionComponent {
    activeModal = inject(NgbActiveModal);
    private router = inject(Router);

    @Input() subscription: NoticesSubscription | undefined;

    ngOnInit(): void {
    }

    success() {
        this.activeModal.close();
        this.router.navigateByUrl("/user/subscriptions/notices");
    }

    cancel() {
        this.activeModal.dismiss();
    }
}
